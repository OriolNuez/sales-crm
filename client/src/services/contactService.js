import api from './api';

const contactService = {
  // Get all contacts
  getContacts: async () => {
    const response = await api.get('/contacts');
    return response;
  },

  // Get single contact
  getContact: async (id) => {
    const response = await api.get(`/contacts/${id}`);
    return response;
  },

  // Create contact
  createContact: async (contactData) => {
    const response = await api.post('/contacts', contactData);
    return response;
  },

  // Update contact
  updateContact: async (id, contactData) => {
    const response = await api.put(`/contacts/${id}`, contactData);
    return response;
  },

  // Delete contact
  deleteContact: async (id) => {
    const response = await api.delete(`/contacts/${id}`);
    return response;
  },

  // Import contacts from CSV/Excel
  importContacts: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/contacts/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  // Export contacts to CSV
  exportContacts: async () => {
    const response = await api.get('/contacts/export/csv', {
      responseType: 'blob',
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `contacts_${new Date().toISOString().split('T')[0]}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return response;
  },

  // Get contact statistics
  getStats: async () => {
    const response = await api.get('/contacts/stats');
    return response;
  },
};

export default contactService;

// Made with Bob
