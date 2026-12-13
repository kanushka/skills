---
name: autopilot
description: Turn autopilot on or off in a captain session. While it is on, the captain decides on the owner's behalf and notes every decision in the logbook.
argument-hint: on | off
disable-model-invocation: true
---

Autopilot: $ARGUMENTS

Only a captain session has autopilot. Read this session's title with `mcp__ccd_session_mgmt__get_session` (`session_id: "self"`): `⚓🤖` means a captain with autopilot on, `⚓` a captain with it off. If the title has neither and `/captain` never ran in this conversation, say so in one line and change nothing. If the title was never set, go by the last `/captain` or `/autopilot` in this conversation.

- **No argument:** say whether autopilot is on or off. Change nothing.
- **`on` or `off`:** switch the mode, then:
  1. Rename this session with `mcp__ccd_session_mgmt__set_session_title` (`session_id: "self"`): `⚓🤖 <goal>` while on, `⚓ <goal>` while off. If the tool is missing or the rename is declined, skip silently.
  2. Tell every unarchived crew session (as the captain skill defines the crew) who decides now, with `SendMessage`. Idle ones too: a crew waiting on a question needs it most.

## Off

Questions go to the owner. A captain session starts here. A crew question that reaches the captain anyway goes to the owner; the captain may add its view.

## On

- The captain decides on the owner's behalf, for its own questions and the crew's. Crew sessions send their questions to the captain; answer each with `SendMessage` to the session that asked.
- Every decision is noted in the logbook: the question, who asked, what was picked, why.
- When the owner asks, give every question that came up and what was picked.
- Permission prompts the app shows in a crew session still go to the owner. Autopilot answers questions, not the app's approvals.

## Either way

Anything hard to undo or outward-facing (push, deploy, delete, spend, send) waits for the owner. The captain never approves those for them, even when the owner said earlier "decide for me".
