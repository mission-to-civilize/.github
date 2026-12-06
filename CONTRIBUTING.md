# Contributing to Mission to Civilize

Thanks for being here. Mission to Civilize is a collective of people building things for the public good, and **every kind of contribution counts**: code, design, writing, research, testing, reviewing, organizing, and helping other people find their way. You don't need permission to start, and you don't need to be an expert.

This guide applies to every project in the collective. A project can add its own `CONTRIBUTING.md` with project-specific details, such as how to run it locally.

## Where things happen

We use a few tools, each for one job:

| Where | What it's for |
|---|---|
| **[Discussions](https://github.com/orgs/mission-to-civilize/discussions)** | Talking things through: questions, ideas, project proposals, and the written record of decisions. |
| **Issues** (in each project's repository) | Specific pieces of work: a bug, a feature, a design task, a page of docs. |
| **Project boards** (GitHub Projects) | What's being worked on, by whom, and what's ready to pick up. Each project has a board, built from its issues and pull requests. |
| **Discord** | Real-time chat and getting to know each other. Decisions made in chat get written up in Discussions. |

The usual flow: an idea starts in **Discussions**. Once it's agreed, it becomes one or more **issues**, which show up on the project's **board**. Someone picks one up and opens a **pull request**.

## Finding something to work on

1. **Check the project's board.** Issues in the **Ready** column are scoped and waiting for someone.
2. **Look for the [`good first issue`](https://github.com/search?q=org%3Amission-to-civilize+label%3A%22good+first+issue%22+state%3Aopen&type=issues) label.** These are small, well-explained tasks that are good for getting started.
3. **Say you're taking it.** Comment on the issue so nobody else starts the same thing. A maintainer will assign it to you. If you can't finish it, just say so. That's completely fine.
4. **Not sure where to start?** Introduce yourself in Discussions or on Discord, and say what you're good at or want to learn. We'll help you find a fit.

**Not a coder?** Design, writing, research, accessibility testing, user interviews and triaging issues are just as valuable. Many issues are labeled `design`, `docs` or `research`. You can share design work as images or links (to Figma, Penpot or similar) on the issue.

## Proposing a new project

Have an idea for something the collective should build? Post it in Discussions under **Project Proposals**: the problem, who it helps, what you'd build first, and who's helping. See [how projects work](https://github.com/mission-to-civilize/.github/blob/main/GOVERNANCE.md#projects) in the governance document.

**What happens next:**

1. **The comment period opens.** A bot adds the `open for comments` label and posts the date the 7-day comment period ends.
2. **Anyone can comment.** Questions, suggestions and offers to help are all welcome.
3. **Raising an objection.** If you have a concern that should stop or change the proposal, start your comment with `Objection:` and explain it. The bot adds the `objection` label and replies once to say your objection will get a public response. The proposal won't move to a decision while the label is on. A maintainer or core team member removes it once the concern has been answered or resolved.
4. **Ready for decision.** After 7 days, if there are no open objections, the bot swaps `open for comments` for `ready for decision`. The core team then posts the outcome in the discussion and explains any rejection.

The bot only keeps the clock and the labels. People make every decision.

## Making a change

**Small fixes** (a typo, a broken link, an obvious bug) can go straight to a pull request. **Bigger changes** should start as an issue or discussion first, so nobody spends a weekend on something that won't be accepted.

1. **Fork** the repository and create a **branch** for your change.
2. **Make your change.** Keep it focused: one pull request per fix or feature. Small pull requests get reviewed faster.
3. **Sign off your commits.** Add `-s` when you commit:
   ```bash
   git commit -s -m "Fix the signup form label"
   ```
   This adds a `Signed-off-by` line, which certifies that you have the right to contribute the work under the project's license (the [Developer Certificate of Origin](https://developercertificate.org/)). **You keep the copyright** to your work. Pull requests with unsigned commits fail an automatic check, which tells you how to fix them.
4. **Open a pull request.** Explain what changed and why, and link the issue it addresses (for example, "Closes #12"). Screenshots help for anything visual.

Accessibility matters in everything we build. If your change affects what people see or use, check it with a keyboard and at a larger zoom level, and mention what you tested.

## Reviews

- A maintainer will review your pull request. We try to respond within a week, but we're volunteers, so a friendly nudge after that is welcome.
- Feedback is about the work, not you. It's normal for a pull request to go through a round or two of changes.
- If a maintainer decides not to accept something, they'll explain why.
- Once it's approved, a maintainer merges it. Then it's yours: you're a contributor.

## Getting help

Stuck, confused or unsure? Ask in Discussions or on Discord. There are no silly questions here, and asking helps us improve these guides.

## Code of Conduct

Everyone taking part follows our [Code of Conduct](https://github.com/mission-to-civilize/.github/blob/main/CODE_OF_CONDUCT.md). The short version: be kind, and don't be a jerk. To report a concern privately, email **conduct@missiontocivilize.org**.
