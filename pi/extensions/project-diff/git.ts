import { spawn } from "node:child_process";
import { constants } from "node:fs";
import { lstat, open, readlink } from "node:fs/promises";
import path from "node:path";

export interface ChangedFile {
  path: string;
  originalPath?: string;
  indexStatus: string;
  worktreeStatus: string;
  untracked: boolean;
}

export interface DiffInventory {
  root: string;
  files: ChangedFile[];
}

export interface DiffSection {
  title: string;
  lines: string[];
}

const MAX_BYTES = 2 * 1024 * 1024;
const LIMIT_MESSAGE = "Diff output exceeds the 2 MiB limit. Open this file in an editor instead.";
const CONFLICTS = new Set(["DD", "AU", "UD", "UA", "DU", "AA", "UU"]);

// Paths remain raw for Git; only content destined for the terminal is escaped.
function display(text: string): string {
  return text.replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g, (character) =>
    `\\x${character.charCodeAt(0).toString(16).padStart(2, "0")}`,
  );
}

function checkAbort(signal?: AbortSignal): void {
  if (signal?.aborted) throw new Error("Git diff request was cancelled.");
}

function git(cwd: string, args: string[], signal?: AbortSignal, limit = MAX_BYTES): Promise<Buffer> {
  checkAbort(signal);
  return new Promise((resolve, reject) => {
    const child = spawn("git", ["--literal-pathspecs", "-c", "core.quotePath=true", "-C", cwd, ...args], {
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", GIT_PAGER: "cat", LC_ALL: "C" },
    });
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    let bytes = 0;
    let failure: Error | undefined;
    const stop = (error: Error) => {
      failure ??= error;
      child.kill("SIGKILL");
    };
    const abort = () => stop(new Error("Git diff request was cancelled."));
    signal?.addEventListener("abort", abort, { once: true });
    if (signal?.aborted) abort();
    const collect = (chunks: Buffer[], chunk: Buffer) => {
      if (failure) return;
      bytes += chunk.length;
      if (bytes > limit) stop(new Error(LIMIT_MESSAGE));
      else chunks.push(chunk);
    };
    child.stdout.on("data", (chunk: Buffer) => collect(stdout, chunk));
    child.stderr.on("data", (chunk: Buffer) => collect(stderr, chunk));
    child.on("error", (error) => {
      failure ??= new Error(`Unable to run Git: ${display(error.message)}`);
    });
    child.on("close", (code) => {
      signal?.removeEventListener("abort", abort);
      if (failure) reject(failure);
      else if (code !== 0) reject(new Error(display(Buffer.concat(stderr).toString("utf8").trim()) || `Git exited with code ${code}.`));
      else resolve(Buffer.concat(stdout));
    });
  });
}

export async function loadInventory(cwd: string, signal?: AbortSignal): Promise<DiffInventory> {
  const root = (await git(cwd, ["rev-parse", "--show-toplevel"], signal)).toString("utf8").replace(/\n$/, "");
  const output = (await git(root, ["status", "--porcelain=v1", "-z", "--untracked-files=all", "--ignore-submodules=none"], signal)).toString("utf8");
  const entries = output.split("\0");
  const files: ChangedFile[] = [];
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    if (!entry) continue;
    const indexStatus = entry[0];
    const worktreeStatus = entry[1];
    const file: ChangedFile = {
      path: entry.slice(3), indexStatus, worktreeStatus, untracked: indexStatus === "?" && worktreeStatus === "?",
    };
    // In -z mode the destination comes first, followed by the raw source name.
    if (indexStatus === "R" || indexStatus === "C" || worktreeStatus === "R" || worktreeStatus === "C") {
      file.originalPath = entries[++index];
    }
    files.push(file);
  }
  return { root, files };
}

function validatePath(filename: string): void {
  if (!filename || path.isAbsolute(filename) || filename.includes("\0") || filename.split(path.sep).includes("..")) {
    throw new Error("Invalid repository-relative diff path.");
  }
}

async function untrackedDiff(root: string, filename: string, signal?: AbortSignal): Promise<DiffSection[]> {
  const fullPath = path.resolve(root, filename);
  // Do not traverse symlink directories, even when given a stale inventory.
  const parents = filename.split(path.sep).slice(0, -1);
  let parent = root;
  for (const segment of parents) {
    checkAbort(signal);
    parent = path.join(parent, segment);
    if ((await lstat(parent)).isSymbolicLink()) throw new Error("Refusing to read an untracked file through a symlink directory.");
  }
  checkAbort(signal);
  if ((await lstat(fullPath)).isSymbolicLink()) {
    const target = await readlink(fullPath);
    checkAbort(signal);
    return [{ title: "Untracked symlink", lines: ["@@ -0,0 +1 @@", `+${display(target)}`] }];
  }
  const handle = await open(fullPath, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await handle.stat();
    if (!stat.isFile()) throw new Error("Untracked path is not a regular file.");
    if (stat.size > MAX_BYTES) throw new Error(LIMIT_MESSAGE);
    const buffer = Buffer.alloc(MAX_BYTES + 1);
    let length = 0;
    while (length < buffer.length) {
      checkAbort(signal);
      const { bytesRead } = await handle.read(buffer, length, buffer.length - length, null);
      if (!bytesRead) break;
      length += bytesRead;
    }
    checkAbort(signal);
    if (length > MAX_BYTES) throw new Error(LIMIT_MESSAGE);
    const content = buffer.subarray(0, length);
    if (content.subarray(0, 8000).includes(0)) return [{ title: "Untracked", lines: ["Binary file (untracked; no text preview)."] }];
    if (!length) return [{ title: "Untracked", lines: ["Empty file (untracked)."] }];
    const lines = content.toString("utf8").split("\n");
    if (lines.at(-1) === "") lines.pop();
    const rendered = [`@@ -0,0 +1,${lines.length} @@`, ...lines.map((line) => `+${display(line)}`)];
    if (content[length - 1] !== 10) rendered.push("\\ No newline at end of file");
    return [{ title: "Untracked", lines: rendered }];
  } finally {
    await handle.close();
  }
}

export async function loadFileDiff(root: string, file: ChangedFile, signal?: AbortSignal): Promise<DiffSection[]> {
  checkAbort(signal);
  validatePath(file.path);
  if (file.originalPath !== undefined) validatePath(file.originalPath);
  try {
    if (file.untracked) return await untrackedDiff(root, file.path, signal);
    const paths = file.originalPath ? [file.originalPath, file.path] : [file.path];
    const common = ["diff", "--no-ext-diff", "--no-textconv", "--no-color", "--ignore-submodules=none", "--submodule=short", "--find-renames"];
    const sections: DiffSection[] = [];
    let remaining = MAX_BYTES;
    const addDiff = async (title: string, flags: string[], fallback: string) => {
      const output = await git(root, [...common, ...flags, "--", ...paths], signal, remaining);
      remaining -= output.length;
      const text = output.toString("utf8");
      const lines = text ? display(text).replace(/\n$/, "").split("\n") : [fallback];
      sections.push({ title, lines });
    };
    if (CONFLICTS.has(file.indexStatus + file.worktreeStatus)) {
      await addDiff("Conflict (unmerged)", ["--cc"], "Unmerged path; resolve the conflict in your editor.");
      sections[0].lines.unshift(`Unmerged status: ${file.indexStatus}${file.worktreeStatus}`);
    } else {
      if (file.indexStatus !== " " && file.indexStatus !== "?") {
        await addDiff("Staged", ["--cached"], `Index status: ${file.indexStatus} (no textual diff).`);
      }
      if (file.worktreeStatus !== " " && file.worktreeStatus !== "?") {
        await addDiff("Unstaged", [], `Worktree status: ${file.worktreeStatus} (no textual diff; a submodule may contain untracked changes).`);
      }
    }
    return sections.length ? sections : [{ title: "Diff", lines: ["No changes remain for this file."] }];
  } catch (error) {
    if (error instanceof Error) throw new Error(display(error.message));
    throw new Error("Unable to load the file diff.");
  }
}
