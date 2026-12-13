const mongoose = require('mongoose');

const BUG_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
const BUG_SEVERITIES = ['low', 'medium', 'high', 'critical'];
const BUG_PRIORITIES = ['low', 'medium', 'high'];

const bugSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Bug title is required.'],
      trim: true,
      minlength: [3, 'Bug title must be at least 3 characters.'],
      maxlength: [140, 'Bug title cannot exceed 140 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Bug description is required.'],
      trim: true,
      minlength: [5, 'Bug description must be at least 5 characters.'],
      maxlength: [4000, 'Bug description cannot exceed 4000 characters.'],
    },
    status: {
      type: String,
      enum: {
        values: BUG_STATUSES,
        message: 'Status must be one of: open, in_progress, resolved, closed.',
      },
      default: 'open',
      index: true,
    },
    severity: {
      type: String,
      enum: {
        values: BUG_SEVERITIES,
        message: 'Severity must be one of: low, medium, high, critical.',
      },
      default: 'medium',
      index: true,
    },
    priority: {
      type: String,
      enum: {
        values: BUG_PRIORITIES,
        message: 'Priority must be one of: low, medium, high.',
      },
      default: 'medium',
    },
    projectKey: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Project key cannot exceed 20 characters.'],
      default: 'GENERAL',
    },
    assigneeName: {
      type: String,
      trim: true,
      maxlength: [80, 'Assignee name cannot exceed 80 characters.'],
      default: '',
    },
    reporterName: {
      type: String,
      trim: true,
      maxlength: [80, 'Reporter name cannot exceed 80 characters.'],
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

bugSchema.index({ createdAt: -1 });

const Bug = mongoose.model('Bug', bugSchema);

module.exports = {
  Bug,
  BUG_STATUSES,
  BUG_SEVERITIES,
  BUG_PRIORITIES,
};
