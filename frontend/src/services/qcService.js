import api from './api';

export const qcService = {
  getInspectionJobs: async () => {
    const response = await api.get('/qc/jobs');
    return response.data;
  },

  getInspectionDetail: async (id) => {
    const response = await api.get(`/qc/jobs/${id}`);
    return response.data;
  },

  getHistory: async () => {
    const response = await api.get('/qc/history');
    return response.data;
  },

  getJobInspections: async (jobId) => {
    const response = await api.get(`/qc/jobs/${jobId}/inspections`);
    return response.data;
  },

  submitInspection: async (jobId, data) => {
    const documents = data.documents || [];

    if (documents.length === 0) {
      const response = await api.post(`/qc/jobs/${jobId}/inspections`, data);
      return response.data;
    }

    const formData = new FormData();
    formData.append('result', data.result);
    formData.append('notes', data.notes);

    (data.failed_treatments || []).forEach((item, index) => {
      formData.append(`failed_treatments[${index}][job_treatment_id]`, item.job_treatment_id);
      formData.append(`failed_treatments[${index}][failure_notes]`, item.failure_notes);
    });

    documents.forEach((file, index) => {
      formData.append(`documents[${index}]`, file);
      formData.append(
        `document_descriptions[${index}]`,
        (data.document_descriptions || [])[index] || ''
      );
    });

    const response = await api.post(`/qc/jobs/${jobId}/inspections`, formData);
    return response.data;
  },
};

export default qcService;
