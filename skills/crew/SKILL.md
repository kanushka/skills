---
name: crew
description: Send a task out from the captain session to a new crew session, with a brief that carries the goal, the limits, who decides, and the logbook link.
argument-hint: <task>
disable-model-invocation: true
---

Start a new session for this task now: $ARGUMENTS

Only a captain session sends crew: `/captain` ran in this conversation, or its title (`get_session`, `session_id: "self"`) starts with `⚓`. If neither, say so in one line, suggest `/crew` in the captain session or `/captain` here, and change nothing.

Start without asking, whether the owner typed this or the captain is sending work out on its own (then the task is the owner's request it acts on). An empty typed task: ask what to send.

## Starting it

`start_session` with:

- `initiation: "user_asked"`. `offer` and `own_initiative` wait on a card nobody clicks.
- `context: "fresh"`, the brief as `prompt`, the goal and decisions so far as `background`.
- `use_worktree: true`, so crews never share a checkout; `false` only for read-only work.
- `model`: if the captain runs on the strongest model `start_session` offers, the next strongest; else, or if you can't tell, leave it out. `effort: "medium"`, or the captain's if lower. A model or effort the owner names in the task wins. The app caps both at the captain's own, so never ask higher.

Then read the crew's model and effort with `get_session` and tell the owner if they differ from what was asked.

## The brief

- The owner's message, word for word; the goal and how this task fits it.
- The files or area to work in, what is off limits, what done looks like.
- Who decides: the captain if autopilot is on, else the owner.
- The logbook link (create the logbook first if there is none).
- These rules, copied in:
  1. **Report the verdict first.** Open the final message with the result and anything unverified. Only its start reaches the captain.
  2. **Stop before anything hard to undo or outward-facing** (push, deploy, delete, spend, send). Those wait for the owner, whoever decides the rest.
  3. **Questions.** Owner decides: ask in your own session and wait. Captain decides: `SendMessage` the question to the captain (`parentSessionId` from `get_session`, `session_id: "self"`) and wait.
  4. **The logbook.** Add the decisions and design this task produced: read it by its link right before publishing, merge into what is there, publish against the version you read. On a conflict, read again and redo.
