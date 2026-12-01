import api from './api';

export const orderService = {
  placeOrder: async (orderDto) => {
    const response = await api.post('/api/orders/addOrder', orderDto);
    return response.data;
  },
  getMyOrders: async () => {
    try {
      const response = await api.get('/api/orders/my');
      return response.data;
    } catch {
      return null;
    }
  },
  getAllOrders: async () => {
    try {
      const response = await api.get('/api/orders');
      return response.data;
    } catch {
      return null;
    }
  },
  getOrderById: async (id) => {
    const response = await api.get(`/api/orders/${id}`);
    return response.data;
  },
  cancelOrder: async (id) => {
    const response = await api.patch(`/api/orders/${id}/cancel`);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await api.patch(`/api/orders/${id}/status?status=${encodeURIComponent(status)}`);
    return response.data;
  },
};
