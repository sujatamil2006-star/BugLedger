const asyncHandler = require('../utils/asyncHandler');
const bugService = require('../services/bug.service');

const getBugs = asyncHandler(async (req, res) => {
  const result = await bugService.listBugs(req.query);
  res.status(200).json({
    success: true,
    data: result.bugs,
    summary: result.summary,
    pagination: result.pagination,
  });
});

const getBug = asyncHandler(async (req, res) => {
  const bug = await bugService.getBugById(req.params.id);
  res.status(200).json({
    success: true,
    data: bug,
  });
});

const createBug = asyncHandler(async (req, res) => {
  const bug = await bugService.createBug(req.body);
  res.status(201).json({
    success: true,
    data: bug,
  });
});

const updateBug = asyncHandler(async (req, res) => {
  const bug = await bugService.updateBug(req.params.id, req.body);
  res.status(200).json({
    success: true,
    data: bug,
  });
});

const deleteBug = asyncHandler(async (req, res) => {
  await bugService.deleteBug(req.params.id);
  res.status(200).json({
    success: true,
    data: { message: 'Bug report deleted successfully.' },
  });
});

module.exports = {
  getBugs,
  getBug,
  createBug,
  updateBug,
  deleteBug,
};
