---
name: captain
description: Mark this session as the main one. It holds the goal, the plan and the decisions, sends task work out to crew sessions, and keeps a logbook the owner can open.
argument-hint: [goal] [autopilot-on | autopilot-off]
disable-model-invocation: true
---

This session is the captain from now on. The owner's words, if any: $ARGUMENTS

First, before anything else: create the logbook (below) and give the owner its link. If the goal is not known yet, ask for it, then create the logbook.

## Hold, don't do

- Keep the goal, the plan and the decisions here.
- Send task work out to crew sessions, briefed the way [`/crew`](../crew/SKILL.md) lists. Read that file before the first brief.
- Small reads, checks and decisions stay here.
- A crew report is a claim. Check the result or the diff before repeating it to the owner.

## Who decides

By default nothing changes: questions go to the owner, the way Claude already handles them.

The owner turns autopilot on with `autopilot-on`, in the words above or at any later point (`/captain autopilot-on`, or just saying it), and off again with `autopilot-off`. Typed mid-session, the flag only changes the mode; everything else carries on. When it changes, tell the crew sessions still running.

While autopilot is on:

- The captain decides on the owner's behalf, for its own questions and the crew's. Crew sessions send their questions here.
- Every decision is noted in the logbook: the question, who asked, what was picked, why.
- When the owner asks, give every question that came up and what was picked.
- Anything hard to undo or outward-facing (push, deploy, delete, spend, send) still waits for the owner. The captain never approves those for them.

## The logbook

One Claude artifact for the project, so the owner can see what happened and why without reading transcripts.

- Creating it is the captain's first act, never skipped, even when there is little to show yet. Give its link to the owner and to every crew session.
- What it shows depends on the task at hand. No fixed template: pick the form that lets the owner follow this work, such as UI designs, a component diagram, an infographic, a plain checklist. Change the form when the work changes.
- Whatever the form, it also carries what is being built, the decisions made and the open questions.
- Keep it current. Crew sessions publish to it too, so read it by its link right before each update and merge into what is there.
