import { storeApi } from './axiosConfig';

// ============================================
// 🛒 SERVICIO DE CARRITO - XANO
// ============================================
// Maneja todas las operaciones del carrito de compras
// Conecta con los endpoints de Xano para gestión del carrito
// ============================================

const cartService = {
  // ============================================
  // 📌 OBTENER TODOS LOS CARRITOS
  // ============================================
  // Endpoint: GET /cart
  // Query 3032596
  // ============================================
  getAllCarts: async () => {
    try {
      const response = await storeApi.get('/cart');
      return response.data;
    } catch (error) {
      console.error('Error al obtener carritos:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 OBTENER UN CARRITO POR ID
  // ============================================
  // Endpoint: GET /cart/{cart_id}
  // Query 3032595
  // ============================================
  getCartById: async (cartId) => {
    try {
      const response = await storeApi.get(`/cart/${cartId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener carrito:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 CREAR NUEVO CARRITO
  // ============================================
  // Endpoint: POST /cart
  // Query 3032597
  // ============================================
  createCart: async (cartData) => {
    try {
      const response = await storeApi.post('/cart', cartData);
      return response.data;
    } catch (error) {
      console.error('Error al crear carrito:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ACTUALIZAR CARRITO
  // ============================================
  // Endpoint: PATCH /cart/{cart_id}
  // Query 3032598
  // ============================================
  updateCart: async (cartId, cartData) => {
    try {
      const response = await storeApi.patch(`/cart/${cartId}`, cartData);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar carrito:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ELIMINAR CARRITO
  // ============================================
  // Endpoint: DELETE /cart/{cart_id}
  // Query 3032594
  // ============================================
  deleteCart: async (cartId) => {
    try {
      const response = await storeApi.delete(`/cart/${cartId}`);
      return response.data;
    } catch (error) {
      console.error('Error al eliminar carrito:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 CART_DETAIL - Agregar producto al carrito
  // ============================================
  // Endpoint: POST /cart_detail
  // Query 3032606
  // ============================================
  addItemToCart: async (cartDetailData) => {
    try {
      const response = await storeApi.post('/cart_detail', cartDetailData);
      return response.data;
    } catch (error) {
      console.error('Error al agregar item al carrito:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 CART_DETAIL - Obtener items del carrito
  // ============================================
  // Endpoint: GET /cart_detail
  // Query 3032604
  // ============================================
  getCartDetails: async (params = {}) => {
    try {
      const response = await storeApi.get('/cart_detail', { params });
      return response.data;
    } catch (error) {
      console.error('Error al obtener detalles del carrito:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 CART_DETAIL - Actualizar item del carrito
  // ============================================
  // Endpoint: PATCH /cart_detail/{cart_detail_id}
  // Query 3032607
  // ============================================
  updateCartItem: async (cartDetailId, data) => {
    try {
      const response = await storeApi.patch(`/cart_detail/${cartDetailId}`, data);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar item del carrito:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 CART_DETAIL - Eliminar item del carrito
  // ============================================
  // Endpoint: DELETE /cart_detail/{cart_detail_id}
  // Query 3032599
  // ============================================
  deleteCartItem: async (cartDetailId) => {
    try {
      const response = await storeApi.delete(`/cart_detail/${cartDetailId}`);
      return response.data;
    } catch (error) {
      console.error('Error al eliminar item del carrito:', error);
      throw error;
    }
  },
};

export default cartService;

