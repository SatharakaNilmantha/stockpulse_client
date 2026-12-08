import api from './api';
import { categoryService } from './categoryService';

export { categoryService };

export const userService = {
  /**
   * GET /api/users/me/{email} (Authenticated user)
   */
  getMe: async (email) => {
    const res = await api.get(`/users/me/${encodeURIComponent(email)}`);
    return res.data;
  },

  /**
   * GET /api/users/getAll (ADMIN)
   */
  getAll: async () => {
    const res = await api.get('/users/getAll');
    return res.data;
  },

  /**
   * GET /api/users/{id} (ADMIN)
   */
  getById: async (id) => {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },

  /**
   * PUT /api/users/{id} (ADMIN)
   * Body: UserDto { fullName, phone, isActive, roles }
   */
  update: async (id, userDto) => {
    const res = await api.put(`/users/${id}`, userDto);
    return res.data;
  },

  /**
   * PUT /api/users/{id}/roles (ADMIN)
   * Body: RoleUpdateRequest { roles: string[] } e.g. ["MANAGER"]
   */
  updateRoles: async (id, roles) => {
    const normalizedRoles = Array.isArray(roles) ? roles : [roles];
    const res = await api.put(`/users/${id}/roles`, { roles: normalizedRoles });
    return res.data;
  },

  /**
   * PUT /api/users/{id}/status?active=true|false (ADMIN)
   */
  updateStatus: async (id, active) => {
    const res = await api.put(`/users/${id}/status`, null, {
      params: { active: Boolean(active) },
    });
    return res.data;
  },

  /**
   * DELETE /api/users/{id} (ADMIN - soft-deletes user, returns 204)
   */
  delete: async (id) => {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  },
};

export default userService;
