# Captain and crew

Run a project like a ship. One long-lived session is the captain: it holds the course and keeps the logbook. Each task sails out to its own crew session and reports back. Three small skills, for the Claude desktop app.

| Skill | Runs in | Purpose |
|---|---|---|
| `captain` | Claude desktop app (Code tab) | Marks a session as the main one: it holds the goal, plan and decisions, sends task work out, and keeps a logbook. |
| `crew` | Claude desktop app (Code tab) | Sends one task out from the captain session to a new session, with a full brief. |
| `autopilot` | Claude desktop app (Code tab) | Switches who decides in a captain session: you, or the captain on your behalf. |

The app already starts sessions, tells the main session when one ends a turn, and lets sessions message each other. These skills add only the rules on top. All three run only when you type them; the model never starts them on its own, so they do not compete with `pick-crew`, which picks model and effort for subagents.

## `captain`

```
/captain
/captain rebuild the billing page
/captain rebuild the billing page autopilot-on
```

From then on the captain is at the helm. The session is renamed `⚓ <goal>` so it stands out in the sidebar, and it:

- keeps the goal, plan and decisions, and sends task work to crew sessions. Small reads, checks and decisions stay.
- treats a crew report as a claim and checks the result before repeating it.
- creates **the logbook** as its first act and keeps it current: one Claude artifact showing what is being built, the decisions, the open questions, and a picture that fits the project. Its link goes to every crew session.

You decide everything until you turn on autopilot. `autopilot-on` in the arguments starts with it on.

## `crew`

```
/crew add CSV export to the invoices table
```

Starts a new session on Opus 5.5 at medium effort, whatever model the captain runs on; name another model or effort in the task to override. The session gets your message plus the goal, the files or area, what is off limits, what done looks like, who decides, and the logbook link. The crew session is told to report the verdict and anything unverified first, to stop before anything hard to undo, and to add its decisions and design to the logbook without overwriting anyone else's update.

## `autopilot`

```
/autopilot on
/autopilot off
/autopilot
```

Works only in a captain session; anywhere else it says so and changes nothing. With no argument it reports the current mode.

- **Off** (the start): questions come to you, the way Claude already handles them.
- **On:** the captain decides on your behalf, for itself and for the crew, and notes every decision in the logbook: the question, who asked, what was picked, why. Ask for a summary any time.

Switching renames the session, `⚓🤖 <goal>` while on and `⚓ <goal>` while off, and tells the crew sessions still running. Push, deploy, delete, spend and send always wait for you.

## Requirements

The Claude desktop app's Code tab, for its linked sessions and artifacts. Install all three side by side: `captain` reads the brief list from `crew` and the autopilot rules from `autopilot`.

## Install

```bash
npx skills add kanushka/skills --skill captain --agent claude-code
```

```bash
npx skills add kanushka/skills --skill crew --agent claude-code
```

```bash
npx skills add kanushka/skills --skill autopilot --agent claude-code
```

## Testing

Ten graded cases in `evals/cases/captain.json`, eight in `evals/cases/crew.json` and ten in `evals/cases/autopilot.json`, run through the shared harness. They grade decisions only: what stays and what goes out, what a brief carries, who decides. Real session starts, renames and artifacts are out of its reach. See [TESTING.md](../TESTING.md).
