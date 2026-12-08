import api from './api';

export const notificationService = {
  /**
   * GET /api/notifications/my?page=0&size=20
   * Returns Spring Page<NotificationDto>: { content, totalElements, totalPages, number, size }
   */
  getMy: async (page = 0, size = 20) => {
    const res = await api.get('/notifications/my', { params: { page, size } });
    return res.data;
  },

  /**
   * GET /api/notifications?page=0&size=20 (ADMIN)
   * Returns Spring Page<NotificationDto>
   */
  getAll: async (page = 0, size = 20) => {
    const res = await api.get('/notifications', { params: { page, size } });
    return res.data;
  },

  /**
   * PATCH /api/notifications/read-all
   */
  markAllAsRead: async () => {
    const res = await api.patch('/notifications/read-all');
    return res.data;
  },

  /**
   * PATCH /api/notifications/{id}/read
   */
  markAsRead: async (id) => {
    const res = await api.patch(`/notifications/${id}/read`);
    return res.data;
  },

  /**
   * POST /api/notifications/{id}/retry (ADMIN)
   * Returns NotificationDto
   */
  retry: async (id) => {
    const res = await api.post(`/notifications/${id}/retry`);
    return res.data;
  },

  /**
   * GET /api/notifications/{id}/logs (ADMIN)
   * Returns List<NotificationLogDto>
   */
  getLogs: async (id) => {
    const res = await api.get(`/notifications/${id}/logs`);
    return res.data;
  },

  /**
   * DELETE /api/notifications/{id} (ADMIN)
   */
  delete: async (id) => {
    const res = await api.delete(`/notifications/${id}`);
    return res.data;
  },
};

export default notificationService;
