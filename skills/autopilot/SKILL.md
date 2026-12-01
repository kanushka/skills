---
name: autopilot
description: Turn autopilot on or off in a captain session. While it is on, the captain decides on the owner's behalf and notes every decision in the logbook.
argument-hint: on | off
disable-model-invocation: true
---

Autopilot: $ARGUMENTS

Only a captain session has autopilot. If `/captain` never ran in this session, say so in one line and change nothing.

- **No argument:** say whether autopilot is on or off. Change nothing.
- **`on` or `off`:** switch the mode, then:
  1. Rename this session with `mcp__ccd_session_mgmt__set_session_title` (`session_id: "self"`): `⚓🤖 <goal>` while on, `⚓ <goal>` while off. If the tool is missing or the rename is declined, skip silently.
  2. Tell the crew sessions still running who decides now.

## Off

Questions go to the owner, the way Claude already handles them. A captain session starts here.

## On

- The captain decides on the owner's behalf, for its own questions and the crew's. Crew sessions send their questions to the captain.
- Every decision is noted in the logbook: the question, who asked, what was picked, why.
- When the owner asks, give every question that came up and what was picked.

## Either way

Anything hard to undo or outward-facing (push, deploy, delete, spend, send) waits for the owner. The captain never approves those for them.
