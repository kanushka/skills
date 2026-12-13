---
name: stand-down
description: Wind up a captain session's crew. Archive every crew session whose work is done, with its worktree, and log what shipped and what is still open.
disable-model-invocation: true
---

Stand down the crew.

Only a captain session stands its crew down: `/captain` ran in this conversation, or its title (`get_session`, `session_id: "self"`) starts with `⚓`. A crew session is not one. Otherwise say so in one line, name the captain session if you know it, and change nothing.

Typing this is the owner's consent to archive every done crew session, so do not ask per session; the app may still show its own card. The captain itself stays open.

## Done

The crew is every session in `list_sessions` (`linked: true`, `limit: 200`) whose `startedBy` is this session's id. One is done when all four hold; check each yourself (`get_session`, `gh pr view`, `git`):

1. **Landed:** its PR is merged; with no PR, its commits are on the branch the work was meant for (its worktree's base, or the branch it committed to); with no commits (an investigation), its findings are in the logbook. Pushed but never merged has not landed.
2. **Clean:** nothing uncommitted in its worktree, or, without one, in the files its report and diff show it edited.
3. **Idle:** `state` is `idle` or `unread`.
4. **Answered:** `state` is not `needs_input` or `failed`, and its last message is a report, not a question or a pending approval.

Done: `archive_session` with the landing as the reason (`PR #12 merged`); that removes its worktree. If the app refuses or keeps the worktree, count it as left with the app's reason. Not done: leave it, with the first failed check as the reason. Finished when every crew session is cleared or left.

## Wind up

1. Reply with two lists, also added to the logbook: cleared (each with its PR or commits) and left (each with its reason).
2. None left: set autopilot off without its rename or messages, then rename this session `✅ <goal>` with `set_session_title` (`session_id: "self"`), skipping if that fails. Any left: keep mode and title; `/stand-down` again later.
