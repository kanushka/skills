# Everyday Agent Skills

[![skills.sh](https://skills.sh/b/kanushka/skills)](https://skills.sh/kanushka/skills)

Skills for **Claude Code** and **Codex** that I use every day: when to hand a task to a subagent and which model to give it, how to review a pull request, how to take one through review. Each one is backed by evals that show it changes what the model does. Browse them at [skills.kanushka.com](https://skills.kanushka.com).

## Skills

| Skill | Agent | What it does |
|---|---|---|
| [`pick-claude-crew`](docs/crew-selection.md) | Claude Code | Picks whether to delegate, and each subagent's model and effort |
| [`pick-codex-crew`](docs/crew-selection.md) | Codex | The same, for Codex subagents |
| [`pick-crew`](docs/crew-selection.md) *(experimental)* | Claude Code | The same, routing each subtask to a Claude or Codex subagent |
| [`babysit-pr`](docs/pull-requests.md) | Any | Answers every open review comment on a PR until the last word is yours |
| [`lgtm-ish`](docs/pull-requests.md) | Claude Code | Reviews a PR and posts only verified findings, as short human comments |
| [`captain`, `crew`, `autopilot`, `stand-down`](docs/captain-and-crew.md) | Claude desktop app | Runs one main session that sends each task out to its own session |

## Install

With the [skills CLI](https://www.skills.sh/docs/cli), no clone needed:

```bash
npx skills add kanushka/skills --skill <name> --agent claude-code   # or --agent codex
```

`--global` installs for every project; `--yes` skips prompts. Install `pick-claude-crew` or `pick-crew`, not both: their triggers overlap.

In Claude Code, each group also installs as a plugin:

```bash
claude plugin install crew-selection --marketplace kanushka/skills           # pick-claude-crew
claude plugin install crew-selection-two-lane --marketplace kanushka/skills  # pick-crew
claude plugin install pull-requests --marketplace kanushka/skills
claude plugin install captain-and-crew --marketplace kanushka/skills
```

## Testing

One harness grades every skill with and without it loaded. See [TESTING.md](TESTING.md).

## License

[MIT](LICENSE). `lgtm-ish` is adapted from Anthropic's Apache-2.0 [`code-review`](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review) plugin.
