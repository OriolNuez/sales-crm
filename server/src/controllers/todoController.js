const { Todo, Account } = require('../models');
const { Op } = require('sequelize');

// @desc    Get all todos for current user
// @route   GET /api/todos
// @access  Private
const getTodos = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    
    // Build filter
    const where = { owner_id: req.user.id };
    
    if (status) {
      where.status = status;
    }
    
    if (priority) {
      where.priority = priority;
    }
    
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    const todos = await Todo.findAll({
      where,
      include: [
        {
          model: Account,
          as: 'account',
          attributes: ['id', 'name']
        }
      ],
      order: [
        ['due_date', 'ASC NULLS LAST'],
        ['created_at', 'DESC']
      ]
    });
    
    res.json({
      success: true,
      count: todos.length,
      data: todos
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single todo
// @route   GET /api/todos/:id
// @access  Private
const getTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      },
      include: [
        {
          model: Account,
          as: 'account',
          attributes: ['id', 'name']
        }
      ]
    });
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        error: { message: 'Todo not found' }
      });
    }
    
    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new todo
// @route   POST /api/todos
// @access  Private
const createTodo = async (req, res, next) => {
  try {
    const { title, description, priority, status, due_date } = req.body;
    
    const todo = await Todo.create({
      title,
      description,
      priority,
      status,
      due_date,
      owner_id: req.user.id
    });
    
    res.status(201).json({
      success: true,
      data: todo
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update todo
// @route   PUT /api/todos/:id
// @access  Private
const updateTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      }
    });
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        error: { message: 'Todo not found' }
      });
    }
    
    const { title, description, priority, status, due_date } = req.body;
    
    await todo.update({
      title: title || todo.title,
      description: description !== undefined ? description : todo.description,
      priority: priority || todo.priority,
      status: status || todo.status,
      due_date: due_date !== undefined ? due_date : todo.due_date
    });
    
    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete todo
// @route   DELETE /api/todos/:id
// @access  Private
const deleteTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findOne({
      where: {
        id: req.params.id,
        owner_id: req.user.id
      }
    });
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        error: { message: 'Todo not found' }
      });
    }
    
    await todo.destroy();
    
    res.json({
      success: true,
      message: 'Todo deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get todo statistics
// @route   GET /api/todos/stats
// @access  Private
const getTodoStats = async (req, res, next) => {
  try {
    const [total, notStarted, inProgress, completed, overdue] = await Promise.all([
      Todo.count({ where: { owner_id: req.user.id } }),
      Todo.count({ where: { owner_id: req.user.id, status: 'not_started' } }),
      Todo.count({ where: { owner_id: req.user.id, status: 'in_progress' } }),
      Todo.count({ where: { owner_id: req.user.id, status: 'completed' } }),
      Todo.count({
        where: {
          owner_id: req.user.id,
          status: { [Op.ne]: 'completed' },
          due_date: { [Op.lt]: new Date() }
        }
      })
    ]);
    
    res.json({
      success: true,
      data: {
        total,
        notStarted,
        inProgress,
        completed,
        overdue
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTodos,
  getTodo,
  createTodo,
  updateTodo,
  deleteTodo,
  getTodoStats
};

// Made with Bob
