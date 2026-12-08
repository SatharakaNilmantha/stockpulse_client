import api from './api';

export const authService = {
  /**
   * POST /api/auth/login
   * Body: { email, password }
   * Returns AuthResponse: { accessToken, refreshToken, tokenType, userId, email, fullName, roles }
   */
  login: async ({ email, password }) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },

  /**
   * POST /api/auth/register
   * Body: { email, password, fullName, phone }
   * Returns confirmation string (201 Created). New accounts are Buyers awaiting admin approval.
   */
  register: async ({ email, password, fullName, phone }) => {
    const res = await api.post('/auth/register', { email, password, fullName, phone });
    return res.data;
  },

  /**
   * POST /api/auth/refresh
   * Body: { refreshToken }
   * Returns new AuthResponse with refreshed accessToken/refreshToken.
   */
  refresh: async (refreshToken) => {
    const res = await api.post('/auth/refresh', { refreshToken });
    return res.data;
  },

  /**
   * GET /api/auth/test
   * Public health check endpoint on AuthController.
   */
  test: async () => {
    const res = await api.get('/auth/test');
    return res.data;
  },
};

export default authService;
