# Captain and crew

Run a project like a ship. One long-lived session is the captain: it holds the course and keeps the logbook. Each task sails out to its own crew session and reports back. Two small skills, for the Claude desktop app.

| Skill | Runs in | Purpose |
|---|---|---|
| `captain` | Claude desktop app (Code tab) | Marks a session as the main one: it holds the goal, plan and decisions, sends task work out, and keeps a logbook. |
| `crew` | Claude desktop app (Code tab) | Sends one task out from the captain session to a new session, with a full brief. |

The app already starts sessions, tells the main session when one ends a turn, and lets sessions message each other. These skills add only the rules on top. Both run only when you type them; the model never starts them on its own, so they do not compete with `pick-crew`, which picks model and effort for subagents.

## `captain`

```
/captain
/captain rebuild the billing page autopilot-on
/captain autopilot-on
/captain autopilot-off
```

From then on the captain is at the helm. The session:

- keeps the goal, plan and decisions, and sends task work to crew sessions. Small reads, checks and decisions stay.
- treats a crew report as a claim and checks the result before repeating it.
- creates **the logbook** as its first act and keeps it current: one Claude artifact showing what is being built, the decisions, the open questions, and a picture that fits the project. Its link goes to every crew session.

**Autopilot.** By default nothing changes: questions come to you, the way Claude already handles them. Pass `autopilot-on` at the start or at any point later and the captain decides on your behalf, for itself and for the crew, and notes every decision in the logbook: the question, who asked, what was picked, why. Ask for a summary any time; `autopilot-off` hands decisions back. Push, deploy, delete, spend and send always wait for you.

## `crew`

```
/crew add CSV export to the invoices table
```

Starts a new session on Opus 5.5 at medium effort, whatever model the captain runs on; name another model or effort in the task to override. The session gets your message plus the goal, the files or area, what is off limits, what done looks like, who decides, and the logbook link. The crew session is told to report the verdict and anything unverified first, to stop before anything hard to undo, and to add its decisions and design to the logbook without overwriting anyone else's update.

## Requirements

The Claude desktop app's Code tab, for its linked sessions and artifacts. Install both skills side by side: `captain` reads the brief list from `crew`.

## Install

```bash
npx skills add kanushka/skills --skill captain --agent claude-code
```

```bash
npx skills add kanushka/skills --skill crew --agent claude-code
```

## Testing

No eval cases. The shared harness grades a JSON verdict from a rendered prompt, and these skills change how sessions behave over a whole project, which is out of its reach.
