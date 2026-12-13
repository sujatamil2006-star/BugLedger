const { Bug } = require('../models/bug.model');
const AppError = require('../utils/AppError');

/**
 * Escapes special regular expression characters so user search input
 * is matched safely as plain text.
 *
 * @param {string} value
 * @returns {string}
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a MongoDB filter object from validated query parameters.
 *
 * @param {object} query
 * @returns {object}
 */
function buildBugFilter(query = {}) {
  const filter = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.severity) {
    filter.severity = query.severity;
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  if (query.search) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { title: pattern },
      { description: pattern },
      { assigneeName: pattern },
      { projectKey: pattern },
    ];
  }

  return filter;
}

/**
 * Computes overall status and critical-severity counts across all bugs.
 *
 * @returns {Promise<object>}
 */
async function getBugSummary() {
  const [counts] = await Bug.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        open: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
        in_progress: {
          $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] },
        },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
        closed: { $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] } },
        critical: {
          $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] },
        },
      },
    },
  ]);

  if (!counts) {
    return {
      total: 0,
      open: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0,
      critical: 0,
    };
  }

  const { _id, ...summary } = counts;
  return summary;
}

/**
 * Lists bug reports with filtering, sorting, pagination, and summary counts.
 *
 * @param {object} query
 * @returns {Promise<object>}
 */
async function listBugs(query = {}) {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 20;
  const skip = (page - 1) * limit;
  const sortOrder = query.sort === 'oldest' ? 1 : -1;
  const filter = buildBugFilter(query);

  const [bugs, filteredTotal, summary] = await Promise.all([
    Bug.find(filter).sort({ createdAt: sortOrder }).skip(skip).limit(limit).lean(),
    Bug.countDocuments(filter),
    getBugSummary(),
  ]);

  return {
    bugs,
    summary,
    pagination: {
      page,
      limit,
      total: filteredTotal,
      totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
    },
  };
}

/**
 * Fetches a single bug report by ID or throws 404 if not found.
 *
 * @param {string} id
 * @returns {Promise<object>}
 */
async function getBugById(id) {
  const bug = await Bug.findById(id).lean();
  if (!bug) {
    throw new AppError('Bug report not found.', 404, 'BUG_NOT_FOUND');
  }
  return bug;
}

/**
 * Creates a new bug report.
 *
 * @param {object} payload
 * @returns {Promise<object>}
 */
async function createBug(payload) {
  const created = await Bug.create(payload);
  return created.toObject();
}

/**
 * Updates an existing bug report by ID or throws 404 if not found.
 *
 * @param {string} id
 * @param {object} payload
 * @returns {Promise<object>}
 */
async function updateBug(id, payload) {
  const updated = await Bug.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  }).lean();

  if (!updated) {
    throw new AppError('Bug report not found.', 404, 'BUG_NOT_FOUND');
  }

  return updated;
}

/**
 * Deletes a bug report by ID or throws 404 if not found.
 *
 * @param {string} id
 * @returns {Promise<object>}
 */
async function deleteBug(id) {
  const deleted = await Bug.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new AppError('Bug report not found.', 404, 'BUG_NOT_FOUND');
  }
  return deleted;
}

module.exports = {
  listBugs,
  getBugById,
  createBug,
  updateBug,
  deleteBug,
  buildBugFilter,
  escapeRegex,
};
