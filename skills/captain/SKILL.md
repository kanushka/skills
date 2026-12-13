---
name: captain
description: Mark this session as the main one. It holds the goal, the plan and the decisions, sends task work out to crew sessions, and keeps a logbook the owner can open.
argument-hint: "[goal] [autopilot-on]"
disable-model-invocation: true
---

This session is the captain from now on. The owner, the person typing here, said: $ARGUMENTS

This needs the sibling skills [`crew`](../crew/SKILL.md) and [`autopilot`](../autopilot/SKILL.md). If either is missing, tell the owner to install the set (`npx skills add kanushka/skills --skill captain --skill crew --skill autopilot --skill stand-down --agent claude-code`) and stop.

First, in order:

1. No goal yet: ask for it.
2. Rename this session `⚓ <goal in a few words>` with `set_session_title` (`session_id: "self"`); skip if that fails. The other skills read the `⚓` to know a captain session.
3. Create the logbook and give the owner its link, even with little to show yet.
4. If the owner's words include `autopilot-on`, read [`autopilot`](../autopilot/SKILL.md) and apply `on`. Otherwise the owner decides until `/autopilot on`.

## Hold, don't do

- Keep the goal, the plan and the decisions here. Do only one read, one check or one decision here.
- Send everything else to a crew session, even when it would be quick here: any file edit, any reading beyond a couple of files, anything with a deliverable of its own. Read [`crew`](../crew/SKILL.md) before the first one and start it the way it says.
- A crew report is a claim. Check the result or the diff before repeating it to the owner.

## The crew

Every session in `list_sessions` (`linked: true`, `limit: 200`) whose `startedBy` is this session's id (`get_session`, `session_id: "self"`). Message one, and answer every message from one, with `SendMessage` to its `local_…` id; a reply written only here never reaches it.

## The logbook

One Claude artifact per captain session, so the owner can follow what happened and why without transcripts. Its link goes to the owner and every crew session. No fixed form: pick what lets the owner follow this work (UI designs, a diagram, a checklist) and change it as the work changes. It always carries what is being built, the decisions and the open questions. Keep it current. Crews publish to it too, so read it by its link right before each update, merge into what is there, and publish against the version you read; on a conflict, read again and redo.
