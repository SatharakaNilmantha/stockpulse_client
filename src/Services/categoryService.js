import api from './api';

export const categoryService = {
  /**
   * GET /api/categories/
   */
  getAll: async () => {
    const res = await api.get('/categories/');
    return res.data;
  },

  /**
   * GET /api/categories/{id}
   */
  getById: async (id) => {
    const res = await api.get(`/categories/${id}`);
    return res.data;
  },

  /**
   * POST /api/categories/save (ADMIN | MANAGER)
   * Body: CategoryDto { name, description, isActive }
   */
  create: async (categoryDto) => {
    const res = await api.post('/categories/save', categoryDto);
    return res.data;
  },

  /**
   * PUT /api/categories/{id} (ADMIN | MANAGER)
   * Body: CategoryDto { name, description, isActive }
   */
  update: async (id, categoryDto) => {
    const res = await api.put(`/categories/${id}`, categoryDto);
    return res.data;
  },

  /**
   * DELETE /api/categories/{id} (ADMIN)
   */
  delete: async (id) => {
    const res = await api.delete(`/categories/${id}`);
    return res.data;
  },
};

export default categoryService;
