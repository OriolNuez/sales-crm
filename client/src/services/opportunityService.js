import api from './api';

const opportunityService = {
  // Get all opportunities
  getOpportunities: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/opportunities${queryString ? `?${queryString}` : ''}`);
  },

  // Get pipeline view (grouped by stage)
  getPipeline: async () => {
    return await api.get('/opportunities/pipeline');
  },

  // Get single opportunity
  getOpportunity: async (id) => {
    return await api.get(`/opportunities/${id}`);
  },

  // Create opportunity
  createOpportunity: async (opportunityData) => {
    return await api.post('/opportunities', opportunityData);
  },

  // Update opportunity
  updateOpportunity: async (id, opportunityData) => {
    return await api.put(`/opportunities/${id}`, opportunityData);
  },

  // Update opportunity stage
  updateStage: async (id, stage) => {
    return await api.patch(`/opportunities/${id}/stage`, { stage });
  },

  // Delete opportunity
  deleteOpportunity: async (id) => {
    return await api.delete(`/opportunities/${id}`);
  },

  // Get opportunity statistics
  getStats: async () => {
    return await api.get('/opportunities/stats');
  }
};

export default opportunityService;

// Made with Bob
