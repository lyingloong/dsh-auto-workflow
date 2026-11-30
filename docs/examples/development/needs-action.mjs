/**
 * Deterministic "whose turn is it" inputs for `workflow:needs-action`.
 *
 * The label means "there is something new for the maintainer to look at, and the
 * workflow will not move without them". It must therefore follow the discussion
 * turn, not the workflow's internal state: an authorized comment is the
 * maintainer acting, so the label comes off immediately; it comes back only when
 * newer activity (a workflow reply, a Codex review, a pushed head) exists while
 * the workflow is waiting again.
 *
 * No model is involved: only authors, markers and timestamps.
 */
export const HUMAN_ASSOCIATIONS = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);
/** Invisible marker on every workflow comment, so its author is not read as human. */
export const WORKFLOW_MARKER = '<!-- dsh-workflow -->';

const WORKFLOW_PATTERN = /<!--\s*dsh-workflow\s*-->|\[role=workflow\]/i;
const CODEX_PATTERN = /\[role=codex\]/i;
const BOT_LOGIN = /\[bot\]$/i;

export function markWorkflowComment(body) {
  const value = String(body ?? '');
  return WORKFLOW_PATTERN.test(value) ? value : `${value}\n\n${WORKFLOW_MARKER}`;
}

/** human = the maintainer acting; activity = something the workflow/Codex posted. */
export function commentRole(entry) {
  const login = String(entry?.user?.login ?? entry?.author?.login ?? '');
  const body = String(entry?.body ?? '');
  const association = String(entry?.author_association ?? entry?.authorAssociation ?? '').toUpperCase();
  if (entry?.user?.type === 'Bot' || BOT_LOGIN.test(login) || WORKFLOW_PATTERN.test(body) || CODEX_PATTERN.test(body)) return 'activity';
  if (HUMAN_ASSOCIATIONS.has(association)) return 'human';
  // Unauthorized or unknown authors never move the ball in either direction.
  return 'ignored';
}

function entryTime(entry) {
  return Date.parse(entry?.created_at ?? entry?.createdAt ?? entry?.submitted_at ?? entry?.submittedAt ?? '') || 0;
}

export function needsActionTimes({ comments = [], reviews = [], activityAt = null } = {}) {
  let humanAt = 0;
  let activity = Date.parse(activityAt ?? '') || 0;
  for (const entry of [...comments, ...reviews]) {
    const at = entryTime(entry);
    if (!at) continue;
    const role = commentRole(entry);
    if (role === 'human') humanAt = Math.max(humanAt, at);
    else if (role === 'activity') activity = Math.max(activity, at);
  }
  return { humanAt, activityAt: activity };
}

/**
 * `waiting` is the workflow's own "I will not proceed without a maintainer";
 * `activityAt` covers non-comment activity such as a pushed head.
 */
export function needsAction({ waiting = false, comments = [], reviews = [], activityAt = null } = {}) {
  if (!waiting) return false;
  const { humanAt, activityAt: activity } = needsActionTimes({ comments, reviews, activityAt });
  return activity > humanAt;
}
