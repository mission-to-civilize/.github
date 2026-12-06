// @ts-check
// Runs when a proposal is posted or commented on (or by hand, for older proposals).

const lib = require('./lib.js');

/** @typedef {import('./lib.js').Args} Args */
/** @typedef {import('./lib.js').Proposal} Proposal */

/**
 * Opens the comment period: adds the label and posts the closing date once.
 * @param {Args} args
 * @param {Proposal} proposal
 */
async function openProposal({ github, context, core }, proposal) {
  const { owner, repo } = context.repo;

  if (proposal.closed) {
    core.info(`#${proposal.number} is closed; nothing to do.`);
    return;
  }
  if (proposal.category.slug !== lib.CATEGORY_SLUG) {
    core.info(`#${proposal.number} isn't in Project Proposals; nothing to do.`);
    return;
  }

  const openId = await lib.ensureLabel(github, owner, repo, lib.LABELS.open);
  await lib.addLabel(github, proposal.id, openId);

  if (await lib.hasMarker(github, proposal.id, lib.MARKERS.opened)) {
    core.info(`#${proposal.number} already has its opening comment.`);
    return;
  }

  const deadline = lib.formatEastern(lib.deadlineFor(proposal.createdAt));
  const body = [
    lib.MARKERS.opened,
    `**The comment period for this proposal is open until ${deadline}.**`,
    '',
    `Under [GOVERNANCE.md](https://github.com/mission-to-civilize/.github/blob/main/GOVERNANCE.md#projects), the core team accepts a proposal after ${lib.COMMENT_PERIOD_DAYS} days unless there's a good reason not to, and explains any rejection publicly.`,
    '',
    'Questions, suggestions and offers to help are all welcome below. If you have a concern that should stop or change this proposal, start your comment with **Objection:** and explain it. It will be flagged so it gets a public response before any decision.',
  ].join('\n');

  await lib.addComment(github, proposal.id, body);
  core.info(`Opened the comment period on #${proposal.number} (until ${deadline}).`);
}

/**
 * Flags an objection: adds the label and, for new comments, replies once.
 * @param {Args} args
 * @param {Proposal} proposal
 */
async function flagObjection({ github, context, core }, proposal) {
  const { owner, repo } = context.repo;
  const { payload } = context;

  const objectionId = await lib.ensureLabel(github, owner, repo, lib.LABELS.objection);
  const alreadyFlagged = proposal.labels.includes(lib.LABELS.objection.name);
  await lib.addLabel(github, proposal.id, objectionId);

  // An objection reopens the question even if the comment period had ended.
  if (proposal.labels.includes(lib.LABELS.ready.name)) {
    const readyId = await lib.ensureLabel(github, owner, repo, lib.LABELS.ready);
    await lib.removeLabel(github, proposal.id, readyId);
  }

  if (payload.action !== 'created') {
    core.info(`Objection on #${proposal.number} was edited in; label ${alreadyFlagged ? 'was already' : 'is now'} set.`);
    return;
  }

  // Discussions only nest one level deep, so reply under the top-level comment.
  /** @type {any} */
  const comment = await github.graphql(
    `query($id: ID!) {
      node(id: $id) { ... on DiscussionComment { id replyTo { id } } }
    }`,
    { id: payload.comment.node_id },
  );
  const replyToId = comment.node.replyTo?.id ?? comment.node.id;

  const body = [
    "Thanks for raising this. It's been flagged with the `objection` label.",
    '',
    "A maintainer or the core team will respond here publicly. The label comes off once the concern has been answered or resolved, and the proposal won't move to a decision while it's on.",
  ].join('\n');

  await lib.addComment(github, proposal.id, body, replyToId);
  core.info(`Flagged an objection on #${proposal.number}.`);
}

/**
 * @param {Args} args
 */
async function run(args) {
  const { github, context, core } = args;
  const { owner, repo } = context.repo;
  const { eventName, payload } = context;

  if (eventName === 'workflow_dispatch') {
    const number = Number(payload.inputs?.discussion_number);
    if (!Number.isInteger(number) || number < 1) {
      core.setFailed('discussion_number must be a positive whole number.');
      return;
    }
    await openProposal(args, await lib.getDiscussion(github, owner, repo, number));
    return;
  }

  const proposal = await lib.getDiscussion(github, owner, repo, payload.discussion.number);

  if (eventName === 'discussion') {
    await openProposal(args, proposal);
    return;
  }

  if (eventName === 'discussion_comment') {
    const comment = payload.comment;
    if (comment.user?.type === 'Bot') return;
    if (!lib.isObjection(comment.body ?? '')) return;
    if (proposal.closed) return;
    await flagObjection(args, proposal);
  }
}

module.exports = { run };
