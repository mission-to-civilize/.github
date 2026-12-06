// @ts-check
// Runs once a day: moves proposals whose comment period has ended to "ready for decision".

const lib = require('./lib.js');

/** @typedef {import('./lib.js').Args} Args */

/**
 * @param {Args} args
 */
async function run({ github, context, core }) {
  const { owner, repo } = context.repo;
  const now = Date.now();
  const proposals = await lib.listProposals(github, owner, repo);

  let moved = 0;
  for (const proposal of proposals) {
    if (proposal.closed) continue;
    if (!proposal.labels.includes(lib.LABELS.open.name)) continue;
    if (proposal.labels.includes(lib.LABELS.ready.name)) continue;

    const deadline = lib.deadlineFor(proposal.createdAt);
    if (deadline.getTime() > now) {
      core.info(`#${proposal.number}: comment period runs until ${lib.formatEastern(deadline)}.`);
      continue;
    }
    if (proposal.labels.includes(lib.LABELS.objection.name)) {
      core.info(`#${proposal.number}: comment period is over, but an objection is still open.`);
      continue;
    }

    const readyId = await lib.ensureLabel(github, owner, repo, lib.LABELS.ready);
    const openId = await lib.ensureLabel(github, owner, repo, lib.LABELS.open);
    await lib.addLabel(github, proposal.id, readyId);
    await lib.removeLabel(github, proposal.id, openId);

    if (!(await lib.hasMarker(github, proposal.id, lib.MARKERS.ready))) {
      const body = [
        lib.MARKERS.ready,
        `**The ${lib.COMMENT_PERIOD_DAYS}-day comment period has ended with no open objections.**`,
        '',
        'This proposal is now ready for a decision. The core team will post the outcome here.',
      ].join('\n');
      await lib.addComment(github, proposal.id, body);
    }

    moved += 1;
    core.info(`#${proposal.number}: marked ready for decision.`);
  }

  core.info(`Checked ${proposals.length} proposal(s); ${moved} moved to ready for decision.`);
}

module.exports = { run };
