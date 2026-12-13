---
name: pick-codex-crew
description: Use before spawning Codex subagents when deciding whether to delegate, whether work can run in parallel, or which Codex model (Luna, Terra, Sol) and reasoning effort to assign.
---

# Pick Codex Crew

Choose the cheapest subagents that clear two independent floors: **judgment** and **depth**. Model buys judgment; effort buys depth.

## Select the Subagents

1. **Decide whether to delegate.** Spawn for bounded isolation, parallelism, or independent review; keep connecting decisions in the parent. Done when each subtask has a distinct deliverable.
2. **Build the feasible set.** Read `spawn_agent` or the active schema and retain accepted values within the session cap: `Sol > Terra > Luna`. Done when every candidate is exposed and at or below the parent tier.
3. **Choose model.** Use ambiguity, novelty, domain judgment, failure cost, and blast radius. Done when the cheapest feasible model clears the judgment signals below.
4. **Choose effort independently.** Use depth, search breadth, context size, step count, and interacting constraints. Done when the cheapest exposed effort clears the depth signals below.
5. **Check the pair.** Improve context or verification when cheaper than either axis. Honour a model or effort the user pinned, and report the floor that pin overshoots or misses. Done when every axis sits at its cheapest clearing value or carries a reported pin.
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
| low | Answer from supplied context: few steps, a narrow deliverable, no search |
| medium | Multi-step implementation or bounded analysis, an exhaustive repository sweep, or moderately interacting constraints |
| high | Broad or unfamiliar search, large context, many interactions, or incomplete evidence |
| highest exposed | Exceptional depth that high effort cannot cover reliably |

Route security and failure-cost signals to model; route effort solely by depth signals, including for security and architecture work. Bounded security adjudication can use Sol/low; broad precedented implementation can use Terra/high. An exhaustive mechanical rename uses Luna/medium: the sweep adds depth, not judgment. New logic, however precedented, needs at least Terra.

## Escalation

When output misses a floor, repair context and scope, strengthen verification, then raise effort for depth or model for judgment.

If the feasible set cannot clear a floor, dispatch the strongest feasible value and report the gap, or ask the user to raise the session tier.

## Dispatch Contract

Give each subagent one deliverable, minimal context, boundaries, and a checkable completion criterion. Pass `model` and `reasoning_effort` through the spawn call's fields; when it exposes no `model` field, the agent inherits the parent's model. Parallel agents get disjoint files or read-only scopes.
