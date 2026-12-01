---
name: stand-down
description: Wind up a captain session's crew. Archive every crew session whose work is done, with its worktree, and log what shipped and what is still open.
disable-model-invocation: true
---

Stand down the crew.

Only a captain session stands its crew down. If `/captain` never ran in this session, a crew session included, say so in one line, name the captain session if you know it, and change nothing.

The owner typed this, so clear done crew sessions without asking first; the app may still show its own approval card for each one. This session is the captain: it stays open, whatever its state.

## The crew

Every session in `mcp__ccd_session_mgmt__list_sessions` (`linked: true`) whose `startedBy` is this session.

A crew session is **done** when all four hold. Check each one yourself (`mcp__ccd_session_mgmt__get_session`, `gh pr view`, `git`):

1. **Landed:** its PR is merged; with no PR, its commits are on the target branch or pushed.
2. **Clean:** nothing uncommitted in its worktree, or, with no worktree, in the files it changed.
3. **Idle:** not running.
4. **Answered:** its last turn ended on a report, not on a question or an approval waiting on the owner.

## Clear or leave

- **Done:** archive it with `mcp__ccd_session_mgmt__archive_session`, with the landing as the reason (`PR #12 merged`). Archiving removes its worktree too. If the app refuses, or keeps the worktree, count the session as left with the app's reason, and leave any kept worktree for the owner.
- **Not done:** leave it as it is, with the first check it fails as the reason.

Done when every crew session is either cleared or left with a reason.

## Wind up

1. Reply with two lists: cleared (each with its PR or commits) and left (each with its reason).
2. Add the same to the logbook: what shipped, what is still open.
3. If no crew session is left: switch autopilot off if it is on (no crew is left to tell), then rename this session `✅ <goal>` with `mcp__ccd_session_mgmt__set_session_title` (`session_id: "self"`). If the tool is missing or the rename is declined, skip silently. While any are left, keep the mode and the title; run `/stand-down` again once they are done.
