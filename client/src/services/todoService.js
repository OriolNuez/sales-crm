import api from './api';

const todoService = {
  // Get all todos
  getTodos: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/todos${queryString ? `?${queryString}` : ''}`);
  },

  // Get single todo
  getTodo: async (id) => {
    return await api.get(`/todos/${id}`);
  },

  // Create todo
  createTodo: async (todoData) => {
    return await api.post('/todos', todoData);
  },

  // Update todo
  updateTodo: async (id, todoData) => {
    return await api.put(`/todos/${id}`, todoData);
  },

  // Delete todo
  deleteTodo: async (id) => {
    return await api.delete(`/todos/${id}`);
  },

  // Get todo statistics
  getStats: async () => {
    return await api.get('/todos/stats');
  }
};

export default todoService;

// Made with Bob
