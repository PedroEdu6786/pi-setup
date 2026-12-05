import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, writeFile, rename, rm, symlink, realpath } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadInventory, loadFileDiff } from "../git.ts";

const git = (root, ...args) => execFileSync("git", ["-C", root, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
async function repository(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), "project-diff-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  git(root, "init", "-q");
  git(root, "config", "user.name", "Diff Test");
  git(root, "config", "user.email", "diff@example.invalid");
  git(root, "config", "commit.gpgsign", "false");
  git(root, "config", "core.autocrlf", "false");
  return root;
}
async function commit(root, filename = "file.txt", content = "original\n") {
  await writeFile(path.join(root, filename), content);
  git(root, "add", "--", filename);
  git(root, "commit", "-qm", "initial");
}
const text = (sections) => sections.flatMap((section) => section.lines).join("\n");

test("keeps staged and unstaged changes separate even when they cancel", async (t) => {
  const root = await repository(t);
  await commit(root);
  await writeFile(path.join(root, "file.txt"), "staged\n");
  git(root, "add", "file.txt");
  await writeFile(path.join(root, "file.txt"), "original\n");
  await mkdir(path.join(root, "subdir"));
  const inventory = await loadInventory(path.join(root, "subdir"));
  assert.equal(inventory.root, await realpath(root));
  assert.equal(inventory.files.length, 1);
  assert.equal(inventory.files[0].indexStatus, "M");
  assert.equal(inventory.files[0].worktreeStatus, "M");
  const sections = await loadFileDiff(root, inventory.files[0]);
  assert.deepEqual(sections.map((section) => section.title), ["Staged", "Unstaged"]);
  assert.match(text([sections[0]]), /\+staged/);
  assert.match(text([sections[1]]), /-staged\n\+original/);
});

test("lists untracked files but not ignored files; renders unicode, tabs and safe controls", async (t) => {
  const root = await repository(t);
  await writeFile(path.join(root, ".gitignore"), "ignored\n");
  await writeFile(path.join(root, "ignored"), "secret");
  await mkdir(path.join(root, "nested"));
  await writeFile(path.join(root, "nested", "new.txt"), "café\t世界\n\x1b[31mbad\r\x9b\x07");
  const inventory = await loadInventory(root);
  assert(!inventory.files.some((file) => file.path === "ignored"));
  const file = inventory.files.find((file) => file.path === "nested/new.txt");
  assert.equal(file.untracked, true);
  const output = text(await loadFileDiff(root, file));
  assert.match(output, /\+café\t世界/);
  assert(output.includes("+\\x1b[31mbad\\x0d\\x9b\\x07"));
  assert(!output.includes("\x1b"));
  assert.match(output, /No newline at end of file/);
});

test("staged rename retains both raw paths and deletion produces a diff", async (t) => {
  const root = await repository(t);
  await commit(root, "before.txt");
  await rename(path.join(root, "before.txt"), path.join(root, "after.txt"));
  git(root, "add", "-A");
  let inventory = await loadInventory(root);
  assert.equal(inventory.files[0].originalPath, "before.txt");
  assert.equal(inventory.files[0].path, "after.txt");
  assert.match(text(await loadFileDiff(root, inventory.files[0])), /rename from before.txt\nrename to after.txt/);
  git(root, "commit", "-qm", "rename");
  await rm(path.join(root, "after.txt"));
  inventory = await loadInventory(root);
  assert.equal(inventory.files[0].worktreeStatus, "D");
  assert.match(text(await loadFileDiff(root, inventory.files[0])), /deleted file mode/);
});

test("renames with newlines and tabs preserve source and destination names", async (t) => {
  const root = await repository(t);
  const originalPath = "old\nname\t.txt";
  const destination = "new\tname\n.txt";
  await commit(root, originalPath);
  await rename(path.join(root, originalPath), path.join(root, destination));
  git(root, "add", "-A");
  const inventory = await loadInventory(root);
  assert.equal(inventory.files.length, 1);
  assert.equal(inventory.files[0].originalPath, originalPath);
  assert.equal(inventory.files[0].path, destination);
  assert.match(text(await loadFileDiff(root, inventory.files[0])), /rename from/);
});

test("binary files are visible in both tracked and untracked previews", async (t) => {
  const root = await repository(t);
  await commit(root, "binary", Buffer.from([0, 1, 2]));
  await writeFile(path.join(root, "binary"), Buffer.from([0, 3, 4]));
  await writeFile(path.join(root, "new-binary"), Buffer.from([0, 5]));
  const inventory = await loadInventory(root);
  for (const file of inventory.files) assert.match(text(await loadFileDiff(root, file)), /Binary file/);
});

test("unborn HEAD supports staged additions and untracked empty files", async (t) => {
  const root = await repository(t);
  await writeFile(path.join(root, "staged.txt"), "first\n");
  await writeFile(path.join(root, "empty.txt"), "");
  git(root, "add", "staged.txt");
  const inventory = await loadInventory(root);
  const staged = inventory.files.find((file) => file.path === "staged.txt");
  assert.match(text(await loadFileDiff(root, staged)), /\+first/);
  const empty = inventory.files.find((file) => file.path === "empty.txt");
  assert.match(text(await loadFileDiff(root, empty)), /Empty file/);
});

test("unusual paths remain raw and pathspec magic is literal", async (t) => {
  const root = await repository(t);
  const names = [":(glob)*.txt", "-dash", "a\nb\t世界.txt", "quote\"\\name", "star*.txt"];
  for (const name of names) await writeFile(path.join(root, name), `original ${name}\n`);
  git(root, "add", "-A");
  git(root, "commit", "-qm", "weird paths");
  for (const name of names) await writeFile(path.join(root, name), "changed\n");
  const inventory = await loadInventory(root);
  assert.deepEqual(inventory.files.map((file) => file.path).sort(), names.sort());
  for (const file of inventory.files) {
    const output = text(await loadFileDiff(root, file));
    assert.match(output, /\+changed/);
    assert.equal((output.match(/^diff --git/gm) ?? []).length, 1);
  }
});

test("does not follow untracked symlinks outside the repository", async (t) => {
  const root = await repository(t);
  const outside = await mkdtemp(path.join(os.tmpdir(), "project-diff-outside-"));
  t.after(() => rm(outside, { recursive: true, force: true }));
  await writeFile(path.join(outside, "secret"), "DO NOT READ CONTENT");
  await symlink(path.join(outside, "secret"), path.join(root, "link"));
  const inventory = await loadInventory(root);
  const sections = await loadFileDiff(root, inventory.files[0]);
  assert.equal(sections[0].title, "Untracked symlink");
  assert(!text(sections).includes("DO NOT READ CONTENT"));
  await symlink(outside, path.join(root, "directory"));
  await assert.rejects(loadFileDiff(root, { path: "directory/secret", indexStatus: "?", worktreeStatus: "?", untracked: true }), /symlink directory/);
});

test("reports useful unmerged conflict content", async (t) => {
  const root = await repository(t);
  await commit(root);
  const base = git(root, "branch", "--show-current").trim();
  git(root, "checkout", "-qb", "other");
  await writeFile(path.join(root, "file.txt"), "other\n");
  git(root, "commit", "-qam", "other");
  git(root, "checkout", "-q", base);
  await writeFile(path.join(root, "file.txt"), "ours\n");
  git(root, "commit", "-qam", "ours");
  assert.throws(() => git(root, "merge", "other"));
  const inventory = await loadInventory(root);
  const sections = await loadFileDiff(root, inventory.files[0]);
  assert.match(sections[0].title, /Conflict/);
  assert.match(text(sections), /Unmerged status: UU/);
  assert.match(text(sections), /<<<<<<< HEAD/);
});

test("submodule untracked dirt remains visible even without a textual diff", async (t) => {
  const root = await repository(t);
  const source = await repository(t);
  await commit(source);
  git(root, "-c", "protocol.file.allow=always", "submodule", "add", "-q", source, "module");
  git(root, "commit", "-qm", "submodule");
  await writeFile(path.join(root, "module", "loose"), "untracked\n");
  const inventory = await loadInventory(root);
  assert.equal(inventory.files[0].path, "module");
  assert.equal(inventory.files[0].worktreeStatus, "M");
  const sections = await loadFileDiff(root, inventory.files[0]);
  assert.equal(sections[0].title, "Unstaged");
  assert.match(text(sections), /submodule|Subproject/);
});

test("rejects non-repositories, invalid paths and pre-cancelled operations", async (t) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "project-diff-nonrepo-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await assert.rejects(loadInventory(directory), /not a git repository/i);
  const root = await repository(t);
  const file = { path: "../outside", indexStatus: "?", worktreeStatus: "?", untracked: true };
  await assert.rejects(loadFileDiff(root, file), /Invalid repository-relative/);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(loadInventory(root, controller.signal), /cancelled/);
  await assert.rejects(loadFileDiff(root, { ...file, path: "ok" }, controller.signal), /cancelled/);
});

test("cancels a child process after it has been launched", async (t) => {
  const root = await repository(t);
  const controller = new AbortController();
  const pending = loadInventory(root, controller.signal);
  controller.abort();
  await assert.rejects(pending, /cancelled/);
});

test("ignores external diff and textconv commands configured by the repository", async (t) => {
  const root = await repository(t);
  await commit(root);
  await writeFile(path.join(root, ".gitattributes"), "file.txt diff=unsafe\n");
  // A non-existent executable makes accidental invocation observable without running a shell.
  git(root, "config", "diff.external", "project-diff-must-not-execute");
  git(root, "config", "diff.unsafe.textconv", "project-diff-must-not-execute");
  await writeFile(path.join(root, "file.txt"), "changed\n");
  const inventory = await loadInventory(root);
  const file = inventory.files.find((entry) => entry.path === "file.txt");
  assert.match(text(await loadFileDiff(root, file)), /\+changed/);
});

test("bounds untracked reads and child-process diff output explicitly", async (t) => {
  const root = await repository(t);
  await writeFile(path.join(root, "huge"), "x".repeat(2 * 1024 * 1024 + 1));
  let inventory = await loadInventory(root);
  await assert.rejects(loadFileDiff(root, inventory.files[0]), /2 MiB limit/);
  await commit(root, "tracked", "initial\n");
  await writeFile(path.join(root, "tracked"), "x\n".repeat(800_000));
  inventory = await loadInventory(root);
  await assert.rejects(loadFileDiff(root, inventory.files.find((file) => file.path === "tracked")), /2 MiB limit/);
});
