---
name: pick-codex-crew
description: Use before spawning Codex subagents when deciding whether to delegate, whether work can run in parallel, or which GPT-5.6 model and reasoning effort to assign.
---

# Pick Codex Crew

Choose the cheapest subagents that clear two independent floors: **judgment** and **depth**. Model buys judgment; effort buys depth. Verification buys deterministic confidence more cheaply than either.

## Select the Subagents

1. **Decide whether to delegate.** Spawn for bounded isolation, parallelism, or independent review; keep connecting decisions in the parent. Done when each subtask has a distinct deliverable.
2. **Build the feasible set.** Read `spawn_agent` or the active schema and retain accepted values within the session cap: `Sol > Terra > Luna`. Done when every candidate is exposed and at or below the parent tier.
3. **Choose model.** Use ambiguity, novelty, domain judgment, failure cost, and blast radius. Done when the cheapest feasible model clears the judgment signals below.
4. **Choose effort independently.** Use depth, search breadth, context size, step count, and interacting constraints. Done when the cheapest exposed effort clears the depth signals below.
5. **Check the pair.** Improve context or verification when cheaper. Choose the cheapest pairing that independently clears both floors. Done when lowering either axis would miss its floor.
6. **Schedule.** Parallelize independent work; sequence shared files and output dependencies. Done when each dependency is ordered and each parallel pair is independent.
7. **Label every dispatch.** Name each spawned agent `model_effort_task_description` — `sol_high_trace_render_regression`, `luna_rename_test_fixtures` where nothing set effort. `task_name` accepts lowercase letters, digits, and underscores, so join every part with underscores. Resolve each part against what the agent actually runs with, stopping at the first match: model from the spawn call, else the parent's model, which a spawned agent inherits; effort from the spawn call, else the parent's effort, else omitted. Say which part is ambiguous rather than guessing it. Done when every dispatch carries its resolved name.

## Model Floor: Judgment

| Model | Judgment signals |
|---|---|
| Luna | Mechanical rule execution with clear completion checks and strong verification |
| Terra | Routine engineering or review, including precedented implementation, with bounded ambiguity |
| Sol | Security, architecture, conflicting evidence, or high failure cost and blast radius |

## Effort Floor: Depth

| Effort | Depth signals |
|---|---|
| low | Small supplied context, few steps, narrow deliverable, and little search |
| medium | Multi-step or bounded analysis, an exhaustive repository sweep, or moderately interacting constraints |
| high | Broad or unfamiliar search, large context, many interactions, or incomplete evidence |
| highest exposed | Exceptional depth that high effort cannot cover reliably |

Route security and failure-cost signals to model; route effort solely by depth signals, including for security and architecture work. Bounded security adjudication can use Sol/low; broad precedented implementation can use Terra/high. An exhaustive mechanical rename uses Luna/medium: the sweep adds depth, not judgment. Use only values exposed by the active tool.

## Escalation

When output misses a floor, repair context and scope, strengthen verification, then raise effort for depth or model for judgment.

If the feasible set cannot clear both floors, keep the critical reasoning in the parent session or ask the user to raise the session tier.

## Dispatch Contract

Give each subagent one deliverable, minimal context, boundaries, and a checkable completion criterion. Pass `model` and `reasoning_effort` through actual fields. Parallel agents get disjoint files or read-only scopes. The name from step 7 travels with each dispatch, so a running fleet reads back as the subagents this skill picked.
