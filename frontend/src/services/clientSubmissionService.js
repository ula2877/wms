import api from './api';

export const clientSubmissionService = {
  submit: async (formData) => {
    const response = await api.post('/public/client-submissions', formData);
    return response.data;
  },

  getSubmissions: async (params = {}) => {
    const response = await api.get('/client-submissions', { params });
    return response.data;
  },

  getSubmissionById: async (id) => {
    const response = await api.get(`/client-submissions/${id}`);
    return response.data;
  },

  updateSubmission: async (id, data) => {
    const response = await api.put(`/client-submissions/${id}`, data);
    return response.data;
  },
};

export default clientSubmissionService;
