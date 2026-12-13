const { z } = require('zod');
const {
  BUG_STATUSES,
  BUG_SEVERITIES,
  BUG_PRIORITIES,
} = require('../models/bug.model');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const tagsSchema = z
  .array(z.string().trim().min(1).max(30))
  .max(10, 'Maximum of 10 tags allowed.')
  .optional()
  .default([]);

const bugBodyFields = {
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters.')
    .max(140, 'Title cannot exceed 140 characters.'),
  description: z
    .string()
    .trim()
    .min(5, 'Description must be at least 5 characters.')
    .max(4000, 'Description cannot exceed 4000 characters.'),
  status: z.enum(BUG_STATUSES).optional(),
  severity: z.enum(BUG_SEVERITIES).optional(),
  priority: z.enum(BUG_PRIORITIES).optional(),
  projectKey: z
    .string()
    .trim()
    .min(1)
    .max(20, 'Project key cannot exceed 20 characters.')
    .transform((val) => val.toUpperCase())
    .optional(),
  assigneeName: z
    .string()
    .trim()
    .max(80, 'Assignee name cannot exceed 80 characters.')
    .optional(),
  reporterName: z
    .string()
    .trim()
    .max(80, 'Reporter name cannot exceed 80 characters.')
    .optional(),
  tags: tagsSchema,
};

const createBugSchema = {
  body: z.object({
    ...bugBodyFields,
    status: bugBodyFields.status.default('open'),
    severity: bugBodyFields.severity.default('medium'),
    priority: bugBodyFields.priority.default('medium'),
    projectKey: bugBodyFields.projectKey.default('GENERAL'),
    assigneeName: bugBodyFields.assigneeName.default(''),
    reporterName: bugBodyFields.reporterName.default(''),
  }),
};

const updateBugSchema = {
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid bug ID format.'),
  }),
  body: z
    .object({
      title: bugBodyFields.title.optional(),
      description: bugBodyFields.description.optional(),
      status: bugBodyFields.status,
      severity: bugBodyFields.severity,
      priority: bugBodyFields.priority,
      projectKey: bugBodyFields.projectKey,
      assigneeName: bugBodyFields.assigneeName,
      reporterName: bugBodyFields.reporterName,
      tags: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide at least one field to update.',
    }),
};

const bugIdParamSchema = {
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid bug ID format.'),
  }),
};

const listBugsQuerySchema = {
  query: z.object({
    status: z.enum(BUG_STATUSES).optional(),
    severity: z.enum(BUG_SEVERITIES).optional(),
    priority: z.enum(BUG_PRIORITIES).optional(),
    search: z.string().trim().max(100).optional(),
    sort: z.enum(['newest', 'oldest']).optional().default('newest'),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  }),
};

module.exports = {
  createBugSchema,
  updateBugSchema,
  bugIdParamSchema,
  listBugsQuerySchema,
};
