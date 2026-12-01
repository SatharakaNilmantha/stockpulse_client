import api from './api';

export const userService = {
  getAll: async () => {
    try {
      const response = await api.get('/api/users/getAll');
      return response.data;
    } catch {
      return null;
    }
  },
  getById: async (id) => {
    const response = await api.get(`/api/users/${id}`);
    return response.data;
  },
  update: async (id, userDto) => {
    const response = await api.put(`/api/users/${id}`, userDto);
    return response.data;
  },
  updateRoles: async (id, roles) => {
    const response = await api.put(`/api/users/${id}/roles`, { roles });
    return response.data;
  },
  updateStatus: async (id, active) => {
    const response = await api.put(`/api/users/${id}/status?active=${active}`);
    return response.data;
  },
};

export const categoryService = {
  getAll: async () => {
    try {
      const response = await api.get('/api/categories');
      return response.data;
    } catch {
      return null;
    }
  },
  create: async (categoryDto) => {
    const response = await api.post('/api/categories/save', categoryDto);
    return response.data;
  },
  update: async (id, categoryDto) => {
    const response = await api.put(`/api/categories/${id}`, categoryDto);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/api/categories/${id}`);
    return response.data;
  },
};
