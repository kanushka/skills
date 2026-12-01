---
name: crew
description: Send a task out from the captain session to a new crew session, with a brief that carries the goal, the limits, who decides, and the logbook link.
argument-hint: <task>
disable-model-invocation: true
---

Start a new session for this task now: $ARGUMENTS

The owner typed this, so start it without asking first. If the task is empty, ask what to send.

Run the crew session on the latest Opus at medium effort, whatever model the captain is on, unless the owner names another model or effort in the task. If the app will not start it that way, say what it ran with instead.

## The brief

- The owner's message, word for word.
- The goal, and how this task fits it.
- The files or area to work in.
- What is off limits.
- What done looks like.
- Who decides: the captain if autopilot is on, otherwise the owner.
- The logbook's link. A captain session always has a logbook; if this one has none yet, create it first.

Then these rules for the crew session, copied in:

1. **Report the verdict first.** Open the final message with the result and anything left unverified. Only the start of it reaches the captain.
2. **Stop before anything hard to undo or outward-facing** (push, deploy, delete, spend, send). Those wait for the owner, whoever decides the rest.
3. **Questions.** Owner decides: ask in your own session and wait. Captain decides: message the session that started you and wait for its answer.
4. **The logbook.** Add the decisions and design this task produced. Read the logbook by its link right before publishing, merge your change into what is there, and publish to the same link, so nobody's update is lost.
