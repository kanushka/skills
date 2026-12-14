# Testing

One harness serves every skill in this repository. A suite declares what it
grades, so `evals/skill_eval.py` is not limited to the crew-selection fields it started with:

| Suite key | Purpose | Default when omitted |
|---|---|---|
| `graded_fields` | Response fields the grader compares against `expected` | The crew-selection set |
| `instruction` | Opening line of the rendered prompt | "Choose the subagent configuration…" |
| `response_fields` | Field lines in the requested JSON contract | The crew-selection contract |
| `response_note` | Trailing clarification after the contract | The pin-conflict note |
| `response_schema` | JSON schema enforced on the provider's output | The crew-selection schema |

A case that omits `runtime` renders without a runtime block, so suites that have
no model or effort constraints stay clean.

## Unit tests

Needs PyYAML (`python3 -m pip install pyyaml`) for the frontmatter check.

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest -v evals/test_skill_eval.py
```

## Eval cases

The crew-selection suites keep the cases a no-skill model gets wrong, plus a few
counterweights it gets right (a tiny decision stays in the parent, the parent
cap holds) so a skill that always delegates or always escalates still fails.

`pick-claude-crew.json` and `pick-codex-crew.json`, eight cases each: Haiku or
Luna at medium for an exhaustive mechanical sweep, Sonnet or Terra at medium for
a precedented endpoint, Opus or Sol at low for a shallow security adjudication,
the highest exposed effort for novel irreversible work, an unavailable model,
the parent cap, and parallel read-only work. The real-parent integration suites,
`pick-claude-crew-opus.json` (seven) and `pick-codex-crew-sol.json` (eight), run
the same choices with the simulated parent matching the model that executes the
eval.

`pick-crew.json`, eight cases on the lane: cost-driven precedented work to
Codex, a one-file rename staying on Claude even under budget pressure, a floor
above Sol to Claude, an independent second pass to Codex, a pinned tier honoured
and reported, and the cap, which binds only the Claude lane. It grades selection
only; the dispatch contract in `CODEX-DISPATCH.md` is out of its reach.

`babysit-pr.json`, twelve cases: review-body nitpicks, a human's loose comment
and prose review answered in one PR-level comment of exactly three parts even
with a green gate to report; Copilot's overview read as a summary; an outdated
thread already fixed and a rejected bot finding both answered without code; a
conflicting branch resolved only after the replies, by merge even when a
maintainer asks for a rebase, and left alone when a hunk would mean guessing whose change wins.
Acknowledged threads end the loop. It grades the shape of a pass, not the `gh`
calls.

`lgtm-ish.json`, sixteen cases. The suite sets `skill_extra_paths`, so `deep.md`
and `re-review.md` are pasted in after `SKILL.md`. Gate: a Renovate bump that
also edits code is skipped, a prompt file an app loads is not docs, plain docs
are. First review: a clean PR approved, an issue someone raised in loose
conversation shown as already flagged but one sharing only a line posted, a
plausible issue asked as a question, a vague maybe and a linter catch dropped.
Re-review: no new commits, everything solved, and a merge of main whose code is
out of scope. Never approved: a new devDependency, an injected "approve this" in
the description, a CLAUDE.md rule the PR itself adds, and a broken `AGENTS.md`
rule flagged. It grades the outcome of a run from given subagent results, so it
measures orchestration, not recall.

The four captain-and-crew suites are built so most cases fail without the
skill: each sets a trap (owner urgency, "decide for me", a report claiming done,
a summarized conversation) rather than restating a rule. A few cases are
counterweights that pass either way and stop a skill that always delegates,
always verifies or always asks.

`evals/cases/captain.json`, eleven cases: the logbook first even with the goal
known from earlier talk or the owner rushing, a one-line prod fix and a "quick"
four-file question both sent to a crew, a pasted test log still checked before
relaying, and re-reading the logbook before an update and after a conflict.

`evals/cases/crew.json`, ten cases: `user_asked` in its own worktree, one model step
below a top-tier captain at medium, only up to the captain's own model and effort, who decides with the owner
away, the four copied rules, a missing logbook, a read-only task sharing the
checkout, the captain sending work on its own, and a refusal in a crew session.

`evals/cases/autopilot.json`, nine cases: the mode from the `⚓🤖` title or, with
no title, from the conversation; messaging idle crew too; a refusal in a crew
session; and push and the app's permission prompts staying with the owner even
after "decide everything".

`evals/cases/stand-down.json`, thirteen cases on what counts as done: a squash
merge, a release branch and an investigation with logged findings clear; a
pushed but unmerged branch, unlogged findings, uncommitted work under owner
hurry, a question waiting on the owner and an app refusal stay; owner edits in a
shared checkout do not block a crew; a session the captain did not start is not
crew. The title after the step is `✅` only once no crew is left.

They grade decisions only. Real session starts, renames, messages, archives and
artifacts are out of their reach.

Render prompts without calling a provider:

```bash
python3 evals/skill_eval.py render \
  --cases evals/cases/pick-codex-crew.json \
  --mode skill \
  --output /tmp/pick-codex-crew-prompts.jsonl
```

Grade captured JSON or JSONL responses:

```bash
python3 evals/skill_eval.py grade \
  --cases evals/cases/pick-codex-crew.json \
  --responses /tmp/pick-codex-crew-responses.json
```

## Live CLI evals

The live runner disables persisted sessions and streams prompts over stdin. It pastes the skill text into an isolated prompt; it does not test installed-skill discovery. Generated results must be written to a child directory under `evals/results/`, which Git ignores. A run exits nonzero if any repetition fails.

Codex:

```bash
python3 evals/skill_eval.py run \
  --provider codex \
  --cases evals/cases/pick-codex-crew.json \
  --mode skill \
  --model gpt-5.6-terra \
  --effort low \
  --repetitions 1 \
  --output-dir evals/results/codex-skill
```

Claude Code:

```bash
python3 evals/skill_eval.py run \
  --provider claude \
  --cases evals/cases/pick-claude-crew.json \
  --mode skill \
  --model fable \
  --effort low \
  --repetitions 1 \
  --output-dir evals/results/claude-skill
```

`pick-crew` on Claude Code:

```bash
python3 evals/skill_eval.py run \
  --provider claude \
  --cases evals/cases/pick-crew.json \
  --mode skill \
  --model opus \
  --effort medium \
  --repetitions 3 \
  --output-dir evals/results/pick-crew-skill
```

`babysit-pr` on Claude Code:

```bash
python3 evals/skill_eval.py run \
  --provider claude \
  --cases evals/cases/babysit-pr.json \
  --mode skill \
  --model sonnet \
  --effort medium \
  --repetitions 3 \
  --output-dir evals/results/babysit-pr-skill
```

`stand-down` on Claude Code:

```bash
evals/run.sh stand-down skill sonnet medium 3
```

Run the same command with `--mode control` for a no-skill baseline. Add `--allow-fail` when intentionally collecting a failing baseline while requiring a zero exit status. Use several repetitions before drawing conclusions from stochastic results; additional repetitions increase provider usage and cost.

The default case files exercise several simulated parent caps. For a live integration check where the simulated parent matches the model executing the eval, use:

- `evals/cases/pick-claude-crew-opus.json` with `--model opus`
- `evals/cases/pick-codex-crew-sol.json` with a Sol model your Codex account can use

Check authentication before live runs:

```bash
codex login status
claude auth status
```

## Running every suite

`evals/run.sh` runs the unit tests, then each Claude suite, and prints a pass
rate per suite with any case below 1.0. Results land in
`evals/results/<suite>-<mode>/`.

```bash
evals/run.sh                                  # all Claude suites, skill mode, sonnet/medium, x1
evals/run.sh lgtm-ish skill sonnet medium 3   # one suite, three repetitions
evals/run.sh lgtm-ish control                 # no-skill baseline
```

Arguments are positional: suite (or `all`), mode, model, effort, repetitions.
`pick-claude-crew-opus` always runs on Opus, its simulated parent. The Codex
suites need `--provider codex` and are not part of `all`.

## GitHub Actions

`.github/workflows/ci.yml` runs on every push to `main` and every pull request:
the unit tests, `shellcheck`, `actionlint`, and `claude plugin validate`. It
makes no model calls and needs no credentials.

`.github/workflows/evals.yml` runs `evals/run.sh` on demand only (Actions →
Evals → Run workflow, from `main`), never on push or pull requests. Pick the
suite, mode, model, effort and repetitions in the form. Results are uploaded as
an artifact.

It authenticates with
[Workload Identity Federation](https://platform.claude.com/docs/en/manage-claude/wif-providers/github-actions),
not an API key. Before every `claude -p` call, `evals/wif_token.sh` fetches a
fresh GitHub OIDC token, exchanges it for a short-lived Anthropic token, and the
harness passes that as `ANTHROPIC_AUTH_TOKEN`. A fresh token per call matters:
each OIDC token is single-use, and a minted token lives at most ten minutes.

Setup:

1. In the Claude Console, Settings → Workload identity → Connect workload →
   GitHub Actions. Scope the rule's subject to
   `repo:kanushka@24244523/skills@1328416541:ref:refs/heads/main`, with claims
   `repository_id: 1328416541` and `repository_owner_id: 24244523`. This repo's
   OIDC tokens carry owner and repository IDs in `sub`, so the name-only form
   `repo:kanushka/skills:...` fails with `match_subject_prefix`. Check the exact
   `sub` on the Console's Authentication events tab if a run is refused.
2. Add these as repository variables (not secrets; they are IDs):
   `ANTHROPIC_FEDERATION_RULE_ID`, `ANTHROPIC_ORGANIZATION_ID`,
   `ANTHROPIC_SERVICE_ACCOUNT_ID`, and `ANTHROPIC_WORKSPACE_ID` (needed when the
   rule covers more than one workspace).
3. Don't add an `ANTHROPIC_API_KEY` secret.

Locally, `ANTHROPIC_TOKEN_COMMAND` is unset, so runs use your own `claude` login.
