# Governance automation

These scripts handle the clock and the labels for project proposals, as described in [GOVERNANCE.md](../../../GOVERNANCE.md#projects). They never accept or reject anything. People make every decision and write every explanation.

## What happens

| When | What the bot does |
| --- | --- |
| A discussion is posted in (or moved into) **Project Proposals** | Adds `open for comments` and posts the date the 7-day comment period ends |
| Someone comments starting with `Objection:` | Adds `objection`, removes `ready for decision` if it's there, and replies once saying it will get a public response |
| Daily, after the 7 days are up, if there's no `objection` label | Swaps `open for comments` for `ready for decision` and posts that the proposal is ready for a decision |

## What people do

- **Respond to objections publicly.** When an objection has been answered or resolved, a maintainer or core team member removes the `objection` label. The daily check picks the proposal up the next morning.
- **Flag objections the bot missed.** Anyone with triage access can add the `objection` label by hand to an objection that doesn't start with `Objection:`.
- **Decide.** Once a proposal is `ready for decision`, the core team posts the outcome in the discussion, then closes it or marks it answered.

## Files

- `../../workflows/governance-proposal-events.yml`: runs on new proposals and comments
- `../../workflows/governance-daily-check.yml`: runs once a day
- `lib.js`: shared settings (category slug, comment period, label names) and helpers
- `on-event.js`, `daily.js`: the logic for each workflow

## Notes

- **Older proposals:** for a proposal posted before these workflows existed, run "Governance: proposal events" by hand from the Actions tab with its discussion number.
- **Testing:** run "Governance: daily proposal check" by hand from the Actions tab at any time. It only changes proposals whose comment period is over.
- **No loops:** comments the bot posts with `GITHUB_TOKEN` don't trigger workflows.
- **Scheduled runs pause after inactivity:** GitHub disables scheduled workflows in public repos after 60 days with no repository activity. Re-enable it from the Actions tab if that happens.
