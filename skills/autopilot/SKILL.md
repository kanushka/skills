---
name: autopilot
description: Turn autopilot on or off in a captain session. While it is on, the captain decides on the owner's behalf and notes every decision in the logbook.
argument-hint: on | off
disable-model-invocation: true
---

Autopilot: $ARGUMENTS

The mode is in this session's title (`get_session`, `session_id: "self"`): `⚓🤖` on, `⚓` off. With no title set, go by the last `/captain` or `/autopilot` here. Neither title nor `/captain` here: not a captain session; say so in one line and change nothing.

- **No argument:** say whether autopilot is on or off.
- **`on` or `off`:** rename this session `⚓🤖 <goal>` (on) or `⚓ <goal>` (off) with `set_session_title` (`session_id: "self"`), skipping if that fails. Then `SendMessage` every unarchived crew session (as captain defines the crew), idle ones too, who decides now.

**Off:** questions, the crew's included, go to the owner; the captain may add its view.

**On:** the captain decides its own questions and the crew's, answering each crew with `SendMessage`, and logs every decision: question, who asked, pick, why. The app's permission prompts in crew sessions stay with the owner.

**Either way:** push, deploy, delete, spend and send wait for the owner, even after "decide for me".
