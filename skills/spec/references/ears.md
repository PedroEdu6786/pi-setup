# EARS — Easy Approach to Requirements Syntax

EARS constrains each requirement to one of five sentence patterns so it is
atomic, unambiguous, and testable. One behavior per statement. Keywords in
CAPS. "SHALL" marks mandatory behavior.

Keywords: WHEN · WHILE · WHERE · IF/THEN · SHALL

## The five patterns

1. **Ubiquitous** — always active, no trigger.
   `THE SYSTEM SHALL <response>`
   e.g. THE SYSTEM SHALL log all authentication attempts.

2. **Event-driven** — triggered by an event/action.
   `WHEN <trigger> THE SYSTEM SHALL <response>`
   e.g. WHEN a guest submits a booking THE SYSTEM SHALL send a confirmation
   email within 60 seconds.

3. **State-driven** — active while in a state.
   `WHILE <state> THE SYSTEM SHALL <response>`
   e.g. WHILE a reservation is unpaid THE SYSTEM SHALL display the outstanding
   balance.

4. **Optional-feature** — applies only when a feature is present.
   `WHERE <feature is included> THE SYSTEM SHALL <response>`
   e.g. WHERE loyalty rewards are enabled THE SYSTEM SHALL apply the member
   discount at checkout.

5. **Unwanted behavior** — errors / undesired conditions.
   `IF <unwanted condition>, THEN THE SYSTEM SHALL <response>`
   e.g. IF payment authorization fails, THEN THE SYSTEM SHALL hold the booking
   for 15 minutes and notify the guest.

## Complex (combined prefixes)
   `WHILE <state>, WHEN <trigger> THE SYSTEM SHALL <response>`
   e.g. WHILE a property is at full occupancy, WHEN a booking is attempted
   THE SYSTEM SHALL offer the waitlist.

## Rules for good EARS
- One behavior per requirement — split compound sentences.
- The response must be observable/testable — avoid "handle", "support", "manage".
- Name the actor/system explicitly; never a vague "it".
- Keep conditions and responses free of implementation detail (that's /plan's job).
