# Re-review

The user has reviewed this PR before. This run reviews only what changed since, checks the user's earlier comments, and approves only when everything is settled.

## State (from the step 2 agent)

- **Base:** the `commit_id` of the user's latest submitted review. If the PR head equals the base, stop with "no new commits since your last review".
- **Active approval:** the user's latest `APPROVED` review, unless it is now `DISMISSED` or a later review from the user is `CHANGES_REQUESTED` or `COMMENTED` with findings.
- **Earlier comments:** every inline thread the user started (`.../pulls/{n}/comments`, top-level comments only), with path, line, body and replies.

## Scope

- Steps 4–7 cover only the PR's own commits after the base: `git log --no-merges <base>..<branch>`, each read with `git show`. Merge commits that bring in the base branch are skipped, and so is anything they bring in.
- If the base commit no longer exists (force-push), review the whole PR as a first review would, and still check earlier comments.
- Step 4's feedback agent collects only feedback posted after the base review.

## Earlier comments

In parallel with step 5, launch one strong agent per earlier thread. It reads the comment, the replies and the current code at head, and returns, with a one-line reason:
- `solved`: the code now fixes it, or a reply shows it isn't a problem and the user agreed;
- `open`: otherwise.

## Report additions (step 8)

- Start with one line naming the base and head commits reviewed.
- After the new issues, list earlier comments as `✔️ solved` or `⏳ open`, each with `path:line` and the reason.

## Approval rule (step 9)

Approve only when all three hold and step 9 doesn't block approval: no new issues, every earlier comment is `solved`, and no active approval.
- Active approval exists: never approve again. Post new issues as step 9 says, and say "approval still active" in chat.
- Earlier threads stay as they are: list `open` ones in chat, and leave replying and resolving to the user.
