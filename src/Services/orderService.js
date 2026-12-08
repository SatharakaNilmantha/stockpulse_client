import api from './api';

export const orderService = {
  /**
   * POST /api/orders/addOrder (BUYER)
   * Body: OrderDto { shippingAddress, notes, items: [{ productId, quantity }] }
   */
  placeOrder: async (orderDto) => {
    const res = await api.post('/orders/addOrder', orderDto);
    return res.data;
  },

  /**
   * GET /api/orders/my (BUYER)
   */
  getMyOrders: async () => {
    const res = await api.get('/orders/my');
    return res.data;
  },

  /**
   * GET /api/orders (MANAGER | ADMIN)
   */
  getAllOrders: async () => {
    const res = await api.get('/orders');
    return res.data;
  },

  /**
   * GET /api/orders/{id} (Owner | MANAGER | ADMIN)
   */
  getOrderById: async (id) => {
    const res = await api.get(`/orders/${id}`);
    return res.data;
  },

  /**
   * PATCH /api/orders/{id}/cancel (BUYER)
   */
  cancelOrder: async (id) => {
    const res = await api.patch(`/orders/${id}/cancel`);
    return res.data;
  },

  /**
   * PATCH /api/orders/{id}/status?status=CONFIRMED|SHIPPED|DELIVERED|CANCELLED (MANAGER | ADMIN)
   */
  updateStatus: async (id, status) => {
    const res = await api.patch(`/orders/${id}/status`, null, {
      params: { status: String(status).toUpperCase() },
    });
    return res.data;
  },
};

export default orderService;
