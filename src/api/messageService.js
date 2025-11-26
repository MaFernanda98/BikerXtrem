import { storeApi } from './axiosConfig';

// ============================================
// 💬 SERVICIO DE MENSAJES - XANO
// ============================================
// Maneja todas las operaciones de mensajes/contacto
// Conecta con los endpoints de Xano
// ============================================

const messageService = {
  // ============================================
  // 📌 OBTENER TODOS LOS MENSAJES
  // ============================================
  // Endpoint: GET /message
  // Query 3032591
  // ============================================
  getAllMessages: async (params = {}) => {
    try {
      const response = await storeApi.get('/message', { params });
      return response.data;
    } catch (error) {
      console.error('Error al obtener mensajes:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 OBTENER MENSAJE POR ID
  // ============================================
  // Endpoint: GET /message/{message_id}
  // Query 3032590
  // ============================================
  getMessageById: async (messageId) => {
    try {
      const response = await storeApi.get(`/message/${messageId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener mensaje:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 CREAR NUEVO MENSAJE
  // ============================================
  // Endpoint: POST /message
  // Query 3032592
  // ============================================
  createMessage: async (messageData) => {
    try {
      const response = await storeApi.post('/message', messageData);
      return response.data;
    } catch (error) {
      console.error('Error al crear mensaje:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ACTUALIZAR MENSAJE
  // ============================================
  // Endpoint: PATCH /message/{message_id}
  // Query 3032593
  // ============================================
  updateMessage: async (messageId, messageData) => {
    try {
      const response = await storeApi.patch(`/message/${messageId}`, messageData);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar mensaje:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ELIMINAR MENSAJE
  // ============================================
  // Endpoint: DELETE /message/{message_id}
  // Query 3032589
  // ============================================
  deleteMessage: async (messageId) => {
    try {
      const response = await storeApi.delete(`/message/${messageId}`);
      return response.data;
    } catch (error) {
      console.error('Error al eliminar mensaje:', error);
      throw error;
    }
  },
};

export default messageService;

