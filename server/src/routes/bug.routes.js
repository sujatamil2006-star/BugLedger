const express = require('express');
const validate = require('../middleware/validate');
const bugController = require('../controllers/bug.controller');
const {
  createBugSchema,
  updateBugSchema,
  bugIdParamSchema,
  listBugsQuerySchema,
} = require('../validations/bug.validation');

const router = express.Router();

router
  .route('/')
  .get(validate(listBugsQuerySchema), bugController.getBugs)
  .post(validate(createBugSchema), bugController.createBug);

router
  .route('/:id')
  .get(validate(bugIdParamSchema), bugController.getBug)
  .patch(validate(updateBugSchema), bugController.updateBug)
  .delete(validate(bugIdParamSchema), bugController.deleteBug);

module.exports = router;
