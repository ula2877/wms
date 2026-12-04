import api from './api';

export const workshopRequestService = {
  submit: async (formData) => {
    const response = await api.post('/public/workshop-requests', formData);
    return response.data;
  },
};

export default workshopRequestService;
