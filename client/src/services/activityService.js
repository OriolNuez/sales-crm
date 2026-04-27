import api from './api';

const activityService = {
  // Get all activities
  getActivities: async (params = {}) => {
    const response = await api.get('/activities', { params });
    return response;
  },

  // Get single activity
  getActivity: async (id) => {
    const response = await api.get(`/activities/${id}`);
    return response;
  },

  // Create activity
  createActivity: async (activityData) => {
    const response = await api.post('/activities', activityData);
    return response;
  },

  // Update activity
  updateActivity: async (id, activityData) => {
    const response = await api.put(`/activities/${id}`, activityData);
    return response;
  },

  // Delete activity
  deleteActivity: async (id) => {
    const response = await api.delete(`/activities/${id}`);
    return response;
  },

  // Get activity statistics
  getStats: async (params = {}) => {
    const response = await api.get('/activities/stats', { params });
    return response;
  },

  // Get chart data
  getChartData: async (period = 30) => {
    const response = await api.get('/activities/chart-data', {
      params: { period },
    });
    return response;
  },
};

export default activityService;

// Made with Bob
