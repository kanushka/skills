---
name: captain
description: Mark this session as the main one. It holds the goal, the plan and the decisions, sends task work out to crew sessions, and keeps a logbook the owner can open.
argument-hint: "[goal] [autopilot-on]"
disable-model-invocation: true
---

This session is the captain from now on. The owner is the person typing in this session. The owner's words, if any: $ARGUMENTS

This skill relies on its siblings [`crew`](../crew/SKILL.md) and [`autopilot`](../autopilot/SKILL.md), installed next to it. If either file is missing, tell the owner to install the set (`npx skills add kanushka/skills --skill captain --skill crew --skill autopilot --skill stand-down --agent claude-code`) and stop.

First, in this order:

1. If the goal is not known yet, ask for it.
2. Rename this session to `⚓ <goal in a few words>` with `mcp__ccd_session_mgmt__set_session_title` (`session_id: "self"`). The `⚓` prefix is how the other skills recognize a captain session later. If the tool is missing or the rename is declined, skip silently.
3. Create the logbook (below) and give the owner its link. Never skip it, even when there is little to show yet.

## Hold, don't do

- Keep the goal, the plan and the decisions here.
- Stay here only for one read, one check or one decision.
- Everything else goes to a crew session, even when it would be quick here: any file edit, any reading beyond a couple of files, anything that ends in a deliverable of its own. Read [`crew`](../crew/SKILL.md) before the first one and brief and start it the way that file says.
- A crew report is a claim. Check the result or the diff before repeating it to the owner.

## The crew

The crew is every session in `mcp__ccd_session_mgmt__list_sessions` (`linked: true`, `limit: 200`) whose `startedBy` is this session's id (`mcp__ccd_session_mgmt__get_session`, `session_id: "self"`). Message a crew session with `SendMessage`, `to` set to its `local_…` id. Answer every message a crew session sends the same way; a reply written only here never reaches it.

## Who decides

The owner does, until they turn autopilot on with [`/autopilot on`](../autopilot/SKILL.md). If the words above include `autopilot-on`, read that file and apply `on` now, after the three first steps.

## The logbook

One Claude artifact per captain session, so the owner can see what happened and why without reading transcripts. Give its link to the owner and to every crew session.

- What it shows depends on the task at hand. No fixed template: pick the form that lets the owner follow this work, such as UI designs, a component diagram, an infographic, a plain checklist. Change the form when the work changes.
- Whatever the form, it also carries what is being built, the decisions made and the open questions.
- Keep it current. Crew sessions publish to it too, so read it by its link right before each update, merge into what is there, and publish against the version you just read. On a conflict, read it again and redo the change.
