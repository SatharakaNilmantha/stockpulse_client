import api from './api';

export const productService = {
  getAll: async () => {
    try {
      const response = await api.get('/api/products/all');
      return response.data;
    } catch {
      return null;
    }
  },
  getById: async (id) => {
    const response = await api.get(`/api/products/${id}`);
    return response.data;
  },
  save: async (formData) => {
    const response = await api.post('/api/products/save', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/api/products/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/api/products/${id}`);
    return response.data;
  },
  adjustStock: async (id, req) => {
    const response = await api.patch(`/api/products/${id}/stock`, req);
    return response.data;
  },
  getMovements: async (id) => {
    const response = await api.get(`/api/products/${id}/movements`);
    return response.data;
  },
};
