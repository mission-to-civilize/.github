// @ts-check
// Shared helpers for the proposal workflows. See README.md in this folder.

/** @typedef {import('@actions/github-script').AsyncFunctionArguments} Args */
/** @typedef {Args['github']} GitHub */

/**
 * @typedef {object} LabelSpec
 * @property {string} name
 * @property {string} color Hex color without the leading #
 * @property {string} description
 */

/**
 * @typedef {object} Proposal
 * @property {string} id GraphQL node ID
 * @property {number} number
 * @property {string} title
 * @property {string} createdAt ISO timestamp
 * @property {boolean} closed
 * @property {{ slug: string }} category
 * @property {string[]} labels Label names
 */

/** Slug of the Discussions category that holds project proposals. */
const CATEGORY_SLUG = 'project-proposals';

/** GOVERNANCE.md: proposals are accepted after 7 days unless there's a good reason not to. */
const COMMENT_PERIOD_DAYS = 7;

/** Labels the workflows use. Existing labels are left as they are. */
const LABELS = {
  open: /** @type {LabelSpec} */ ({
    name: 'open for comments',
    color: '0e8a16',
    description: 'Proposal is in its public comment period',
  }),
  objection: /** @type {LabelSpec} */ ({
    name: 'objection',
    color: 'd93f0b',
    description: 'An objection is waiting for a public response',
  }),
  ready: /** @type {LabelSpec} */ ({
    name: 'ready for decision',
    color: '1d76db',
    description: 'Comment period is over; waiting on the core team',
  }),
};

/** Hidden markers so the bot never posts the same comment twice. */
const MARKERS = {
  opened: '<!-- mtc-governance-bot:opened -->',
  ready: '<!-- mtc-governance-bot:ready -->',
};

const DISCUSSION_FIELDS = `
  id
  number
  title
  createdAt
  closed
  category { slug }
  labels(first: 20) { nodes { name } }
`;

/**
 * @param {any} node Raw GraphQL discussion node
 * @returns {Proposal}
 */
function toProposal(node) {
  return {
    id: node.id,
    number: node.number,
    title: node.title,
    createdAt: node.createdAt,
    closed: node.closed,
    category: node.category,
    labels: node.labels.nodes.map((/** @type {{ name: string }} */ l) => l.name),
  };
}

/**
 * @param {GitHub} github
 * @param {string} owner
 * @param {string} repo
 * @param {number} number
 * @returns {Promise<Proposal>}
 */
async function getDiscussion(github, owner, repo, number) {
  /** @type {any} */
  const result = await github.graphql(
    `query($owner: String!, $repo: String!, $number: Int!) {
      repository(owner: $owner, name: $repo) {
        discussion(number: $number) { ${DISCUSSION_FIELDS} }
      }
    }`,
    { owner, repo, number },
  );
  return toProposal(result.repository.discussion);
}

/**
 * Every discussion in the proposals category, newest first (up to 100).
 * @param {GitHub} github
 * @param {string} owner
 * @param {string} repo
 * @returns {Promise<Proposal[]>}
 */
async function listProposals(github, owner, repo) {
  /** @type {any} */
  const category = await github.graphql(
    `query($owner: String!, $repo: String!, $slug: String!) {
      repository(owner: $owner, name: $repo) {
        discussionCategory(slug: $slug) { id }
      }
    }`,
    { owner, repo, slug: CATEGORY_SLUG },
  );
  const categoryId = category.repository.discussionCategory?.id;
  if (!categoryId) {
    throw new Error(`No Discussions category with the slug "${CATEGORY_SLUG}" in ${owner}/${repo}.`);
  }

  /** @type {any} */
  const result = await github.graphql(
    `query($owner: String!, $repo: String!, $categoryId: ID!) {
      repository(owner: $owner, name: $repo) {
        discussions(first: 100, categoryId: $categoryId, orderBy: { field: CREATED_AT, direction: DESC }) {
          nodes { ${DISCUSSION_FIELDS} }
        }
      }
    }`,
    { owner, repo, categoryId },
  );
  return result.repository.discussions.nodes.map(toProposal);
}

/**
 * Returns the label's node ID, creating the label if it doesn't exist yet.
 * @param {GitHub} github
 * @param {string} owner
 * @param {string} repo
 * @param {LabelSpec} label
 * @returns {Promise<string>}
 */
async function ensureLabel(github, owner, repo, label) {
  try {
    const { data } = await github.rest.issues.getLabel({ owner, repo, name: label.name });
    return data.node_id;
  } catch (error) {
    if (/** @type {{ status?: number }} */ (error).status !== 404) throw error;
    const { data } = await github.rest.issues.createLabel({ owner, repo, ...label });
    return data.node_id;
  }
}

/**
 * @param {GitHub} github
 * @param {string} labelableId
 * @param {string} labelId
 */
async function addLabel(github, labelableId, labelId) {
  await github.graphql(
    `mutation($labelableId: ID!, $labelIds: [ID!]!) {
      addLabelsToLabelable(input: { labelableId: $labelableId, labelIds: $labelIds }) { clientMutationId }
    }`,
    { labelableId, labelIds: [labelId] },
  );
}

/**
 * @param {GitHub} github
 * @param {string} labelableId
 * @param {string} labelId
 */
async function removeLabel(github, labelableId, labelId) {
  await github.graphql(
    `mutation($labelableId: ID!, $labelIds: [ID!]!) {
      removeLabelsFromLabelable(input: { labelableId: $labelableId, labelIds: $labelIds }) { clientMutationId }
    }`,
    { labelableId, labelIds: [labelId] },
  );
}

/**
 * @param {GitHub} github
 * @param {string} discussionId
 * @param {string} body
 * @param {string} [replyToId] A top-level comment to reply under
 */
async function addComment(github, discussionId, body, replyToId) {
  await github.graphql(
    `mutation($discussionId: ID!, $body: String!, $replyToId: ID) {
      addDiscussionComment(input: { discussionId: $discussionId, body: $body, replyToId: $replyToId }) {
        comment { url }
      }
    }`,
    { discussionId, body, replyToId: replyToId ?? null },
  );
}

/**
 * Whether the bot has already posted a comment carrying this marker.
 * @param {GitHub} github
 * @param {string} discussionId
 * @param {string} marker
 * @returns {Promise<boolean>}
 */
async function hasMarker(github, discussionId, marker) {
  /** @type {any} */
  const result = await github.graphql(
    `query($id: ID!) {
      node(id: $id) {
        ... on Discussion { comments(first: 100) { nodes { body } } }
      }
    }`,
    { id: discussionId },
  );
  return result.node.comments.nodes.some((/** @type {{ body: string }} */ c) => c.body.includes(marker));
}

/**
 * @param {string} createdAt ISO timestamp
 * @returns {Date}
 */
function deadlineFor(createdAt) {
  return new Date(Date.parse(createdAt) + COMMENT_PERIOD_DAYS * 24 * 60 * 60 * 1000);
}

/**
 * Formats a date in US Eastern time, e.g. "Sunday, December 13, 2026 at 2:52 PM ET".
 * @param {Date} date
 * @returns {string}
 */
function formatEastern(date) {
  const text = date.toLocaleString('en-US', {
    timeZone: 'America/New_York',
    dateStyle: 'full',
    timeStyle: 'short',
  });
  return `${text} ET`;
}

/**
 * True when a comment starts with "Objection:" (optionally bold).
 * @param {string} body
 * @returns {boolean}
 */
function isObjection(body) {
  return /^\s*(\*\*|__)?\s*objection\s*:/i.test(body);
}

module.exports = {
  CATEGORY_SLUG,
  COMMENT_PERIOD_DAYS,
  LABELS,
  MARKERS,
  getDiscussion,
  listProposals,
  ensureLabel,
  addLabel,
  removeLabel,
  addComment,
  hasMarker,
  deadlineFor,
  formatEastern,
  isObjection,
};
