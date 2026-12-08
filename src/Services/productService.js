import api from './api';

export const productService = {
  /**
   * GET /api/products/all
   */
  getAll: async () => {
    const res = await api.get('/products/all');
    return res.data;
  },

  /**
   * GET /api/products/{id}
   */
  getById: async (id) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },

  /**
   * GET /api/products/sku/{sku}
   */
  getBySku: async (sku) => {
    const res = await api.get(`/products/sku/${encodeURIComponent(sku)}`);
    return res.data;
  },

  /**
   * POST /api/products/save (ADMIN | MANAGER)
   * Expects multipart/form-data matching @ModelAttribute ProductDto + optional `image` file.
   */
  create: async (productData, imageFile = null) => {
    let payload;
    if (productData instanceof FormData) {
      payload = productData;
    } else {
      payload = new FormData();
      const fields = [
        'sku',
        'name',
        'description',
        'categoryId',
        'price',
        'quantityAvailable',
        'lowStockThreshold',
        'isActive',
      ];
      fields.forEach((key) => {
        if (productData[key] !== undefined && productData[key] !== null && productData[key] !== '') {
          payload.append(key, productData[key]);
        }
      });
      if (imageFile) {
        payload.append('image', imageFile);
      }
    }
    const res = await api.post('/products/save', payload);
    return res.data;
  },

  /**
   * PUT /api/products/{id} (ADMIN | MANAGER)
   * Body: ProductDto JSON
   */
  update: async (id, productDto) => {
    const res = await api.put(`/products/${id}`, productDto);
    return res.data;
  },

  /**
   * DELETE /api/products/{id} (ADMIN)
   */
  delete: async (id) => {
    const res = await api.delete(`/products/${id}`);
    return res.data;
  },

  /**
   * PATCH /api/products/{id}/stock (ADMIN | MANAGER)
   * Body: StockAdjustRequest { movementType: 'IN'|'OUT'|'ADJUST', quantity, notes }
   */
  adjustStock: async (id, stockData) => {
    const res = await api.patch(`/products/${id}/stock`, stockData);
    return res.data;
  },

  /**
   * GET /api/products/{id}/movements (ADMIN | MANAGER)
   */
  getMovements: async (id) => {
    const res = await api.get(`/products/${id}/movements`);
    return res.data;
  },

  /**
   * POST /api/products/{id}/image (ADMIN | MANAGER)
   * Param: `image` MultipartFile
   */
  uploadImage: async (id, imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const res = await api.post(`/products/${id}/image`, formData);
    return res.data;
  },

  /**
   * DELETE /api/products/{id}/image (ADMIN | MANAGER)
   */
  deleteImage: async (id) => {
    const res = await api.delete(`/products/${id}/image`);
    return res.data;
  },
};

export const inventoryService = {
  /**
   * POST /api/inventory/reserve
   * Body: StockBatchRequest { orderId, items: [{ productId, quantity }] }
   */
  reserve: async (batchRequest) => {
    const res = await api.post('/inventory/reserve', batchRequest);
    return res.data;
  },

  /**
   * POST /api/inventory/release
   * Body: StockBatchRequest { orderId, items: [{ productId, quantity }] }
   */
  release: async (batchRequest) => {
    const res = await api.post('/inventory/release', batchRequest);
    return res.data;
  },

  /**
   * POST /api/inventory/confirm
   * Body: StockBatchRequest { orderId, items: [{ productId, quantity }] }
   */
  confirm: async (batchRequest) => {
    const res = await api.post('/inventory/confirm', batchRequest);
    return res.data;
  },
};

export default productService;
