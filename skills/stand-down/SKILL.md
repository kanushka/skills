---
name: stand-down
description: Wind up a captain session's crew. Archive every crew session whose work is done, with its worktree, and log what shipped and what is still open.
disable-model-invocation: true
---

Stand down the crew.

Only a captain session stands its crew down. It is one if `/captain` ran in this conversation or its title (`mcp__ccd_session_mgmt__get_session`, `session_id: "self"`) starts with `⚓`. A crew session is not one. Otherwise say so in one line, name the captain session if you know it, and change nothing.

The owner typed this, which is their explicit agreement to archive every crew session that passes all four checks below, so do not ask again per session; the app may still show its own approval card for each one. This session is the captain: it stays open, whatever its state.

## The crew

Every session in `mcp__ccd_session_mgmt__list_sessions` (`linked: true`, `limit: 200`) whose `startedBy` is this session's id (from `get_session`, `session_id: "self"`).

A crew session is **done** when all four hold. Check each one yourself (`get_session`, `gh pr view`, `git`):

1. **Landed:**
   - with a PR: it is merged.
   - with commits and no PR: they are on the branch the work was meant for (the one its worktree was cut from, or the branch it committed to in a shared checkout). Commits only on a pushed branch that was never merged have not landed.
   - with no commits, because the task was an investigation or a report: its report reached the captain and its findings are in the logbook.
2. **Clean:** nothing uncommitted in its worktree. With no worktree, nothing uncommitted in the files it edited, as its own report and diff show them; changes nobody can tie to it do not count against it.
3. **Idle:** its `state` is `idle` or `unread`. `working` is not idle.
4. **Answered:** its `state` is not `needs_input` or `failed`, and its last message is a report, not a question or an approval waiting on the owner.

## Clear or leave

- **Done:** archive it with `mcp__ccd_session_mgmt__archive_session`, with the landing as the reason (`PR #12 merged`). Archiving removes its worktree too. If the app refuses (a pinned session, one open on screen, one still working), or keeps the worktree, count the session as left with the app's reason, and leave any kept worktree for the owner.
- **Not done:** leave it as it is, with the first check it fails as the reason.

Done when every crew session is either cleared or left with a reason.

## Wind up

1. Reply with two lists: cleared (each with its PR or commits) and left (each with its reason).
2. Add the same to the logbook: what shipped, what is still open.
3. If no crew session is left: set autopilot off if it is on, without the autopilot rename and without messaging anyone (no crew is left), then rename this session `✅ <goal>` with `mcp__ccd_session_mgmt__set_session_title` (`session_id: "self"`). If the tool is missing or the rename is declined, skip silently. While any are left, keep the mode and the title; run `/stand-down` again once they are done.
