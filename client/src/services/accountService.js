import api from './api';

const accountService = {
  // Get all accounts
  getAccounts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/accounts${queryString ? `?${queryString}` : ''}`);
  },

  // Get single account
  getAccount: async (id) => {
    return await api.get(`/accounts/${id}`);
  },

  // Create account
  createAccount: async (accountData) => {
    return await api.post('/accounts', accountData);
  },

  // Update account
  updateAccount: async (id, accountData) => {
    return await api.put(`/accounts/${id}`, accountData);
  },

  // Delete account
  deleteAccount: async (id) => {
    return await api.delete(`/accounts/${id}`);
  },

  // Import accounts from Excel/CSV
  importAccounts: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return await api.post('/accounts/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  // Export accounts to Excel
  exportAccounts: async () => {
    const response = await api.get('/accounts/export', {
      responseType: 'blob'
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `accounts_${new Date().toISOString().split('T')[0]}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return response;
  },

  // Get account statistics
  getStats: async () => {
    return await api.get('/accounts/stats');
  }
};

export default accountService;

// Made with Bob
