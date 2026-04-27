const express = require('express');
const router = express.Router();
const {
  getTodos,
  getTodo,
  createTodo,
  updateTodo,
  deleteTodo,
  getTodoStats
} = require('../controllers/todoController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// Stats route must come before :id route
router.get('/stats', getTodoStats);

// CRUD routes
router.route('/')
  .get(getTodos)
  .post(createTodo);

router.route('/:id')
  .get(getTodo)
  .put(updateTodo)
  .delete(deleteTodo);

module.exports = router;

// Made with Bob
