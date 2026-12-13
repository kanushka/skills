# Codex dispatch

The flag contract for the Codex lane of [`pick-crew`](SKILL.md). Read it before the session's first Codex dispatch.

Dispatch `subagent_type: "codex:codex-rescue"`. That subagent is a thin forwarder: it strips the flags from the prompt, runs Codex, and returns Codex's stdout verbatim.

## Prompt shape

```
--model gpt-5.6-terra --effort medium --fresh --wait

The user explicitly requests model gpt-5.6-terra and reasoning effort medium for this task.

<one deliverable, boundaries, completion criterion>
```

Name the model and the effort in prose as well as in the flags. The forwarder drops flags it does not read as an explicit request, unpredictably, and a dropped flag silently falls back to `model` and `model_reasoning_effort` in `~/.codex/config.toml`.

## Values

- **Model:** the current Codex ID for the tier (`…-luna`, `…-terra`, `…-sol`). IDs change between releases and accounts, so take them from `codex` itself or the user's config, not from this file. The forwarder does not check them.
- **Effort:** `low`, `medium`, `high` or `xhigh`. The forwarder rejects anything outside `none`…`xhigh`, `max` included.
- **Thread:** always pass `--fresh` or `--resume`. With neither, the forwarder resumes the last Codex thread whenever the task text reads like a follow-up.

## Waiting

Always pass `--wait`, which returns Codex's output as the subagent's result. Without it the forwarder may choose `--background`, which returns only a job id, and `/codex:status` and `/codex:result` are user-invoked only.

`--wait` runs Codex inside one Bash call, so the Bash timeout bounds it (two minutes by default, ten at most) and an interrupted turn discards the run. Keep a Codex subtask small; hand longer work to the user to run with `--background`.

## Scope and shape

The forwarder runs Codex write-capable unless the task reads as read-only (review, diagnosis, research), so a read-only subtask says so in the task text. It returns raw stdout, so ask for the output shape inside the task text and keep schema-bound output on the Claude lane.

## Label

A Codex dispatch takes both label parts from its own `--model` and `--effort` flags and names the bare tier: `terra·medium: port the auth handler`. The forwarder's frontmatter says Sonnet, which is not what runs.

## Confirming a dispatch landed

Read the model and effort Codex actually ran with, for each session in the last few minutes:

```bash
find ~/.codex/sessions -name '*.jsonl' -mmin -5 2>/dev/null | while read -r f; do
  echo "$f: $(grep -ohE '"model":"[^"]*"|"effort":"[^"]*"' "$f" | sort -u | tr '\n' ' ')"
done
```

On a mismatch, dispatch again once with both values in prose and flags, then report it.
