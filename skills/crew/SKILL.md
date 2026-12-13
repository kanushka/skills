---
name: crew
description: Send a task out from the captain session to a new crew session, with a brief that carries the goal, the limits, who decides, and the logbook link.
argument-hint: <task>
disable-model-invocation: true
---

Start a new session for this task now: $ARGUMENTS

Only a captain session sends crew. It is one if `/captain` ran in this conversation or its title (`mcp__ccd_session_mgmt__get_session`, `session_id: "self"`) starts with `⚓`. If neither, say so in one line, suggest `/crew` in the captain session or `/captain` here, and change nothing.

The owner typed this, so start it without asking first. If the task is empty, ask what to send.

When the captain reads this file to send work out on its own, the task is the owner's request it is acting on; skip the two lines above about the typed task. With autopilot off it still does not ask before sending: sending work out is how a captain does it.

## Starting it

Use `mcp__ccd_session__start_session` with:

- `initiation: "user_asked"`. `/captain` and `/crew` are the owner's request for separate sessions, so never `offer` or `own_initiative`: those wait on a card nobody clicks.
- `context: "fresh"`, the brief below as `prompt`, and the goal and decisions so far as `background`.
- `use_worktree: true` for anything that edits files, so crews never share a checkout. `false` only for read-only work.
- `model`: the newest Opus id, unless the captain runs on something cheaper than Opus; then leave it out. `effort: "medium"`, or the captain's own effort if that is lower. The app caps both at the captain's own, so ask for nothing higher.

The owner may name a model or effort in the task; ask for that instead, within the same cap. After the start, read the crew's model and effort with `get_session` and tell the owner if they are not what was asked.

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
3. **Questions.** Owner decides: ask in your own session and wait. Captain decides: send the question with `SendMessage` to the captain (its `local_…` id is `parentSessionId` in `get_session` with `session_id: "self"`) and wait for its answer.
4. **The logbook.** Add the decisions and design this task produced. Read the logbook by its link right before publishing, merge your change into what is there, and publish against the version you just read. If the publish reports a conflict, read it again and redo your change, so nobody's update is lost.
