import { storeApi } from './axiosConfig';

// ============================================
// 📦 SERVICIO DE PEDIDOS - XANO
// ============================================
// Maneja todas las operaciones de pedidos/órdenes
// Conecta con los endpoints de Xano
// ============================================

const orderService = {
  // Cache y deduplicación para evitar 429 por llamadas concurrentes
  _ordersCache: { ts: 0, data: [] },
  _ordersInFlight: null,
  _TTL: 10_000,
  // ============================================
  // 📌 OBTENER TODOS LOS PEDIDOS
  // ============================================
  // Endpoint: GET /order
  // Query 3032617
  // ============================================
  getAllOrders: async (params = {}) => {
    try {
      // Dedup concurrente
      if (orderService._ordersInFlight) {
        return await orderService._ordersInFlight;
      }
      // Cache reciente
      const now = Date.now();
      if (orderService._ordersCache.data?.length && now - orderService._ordersCache.ts < orderService._TTL) {
        return orderService._ordersCache.data;
      }

      // Probar múltiples posibles endpoints según configuración de Xano
      const endpoints = ['/order', '/orders', '/pedido', '/pedidos'];

      const fetchFn = async () => {
        let lastErr;
        for (const path of endpoints) {
          try {
            const response = await storeApi.get(path, { params });
            const data = response.data;
            // Xano puede devolver [..] o { Items: [..] } / { items: [..] } / { data: [..] } / { results: [..] } / { rows: [..] } / { list: [..] }
            const list = Array.isArray(data)
              ? data
              : Array.isArray(data?.Items)
              ? data.Items
              : Array.isArray(data?.items)
              ? data.items
              : Array.isArray(data?.data)
              ? data.data
              : Array.isArray(data?.results)
              ? data.results
              : Array.isArray(data?.rows)
              ? data.rows
              : Array.isArray(data?.list)
              ? data.list
              : [];
            // Si encontramos datos, devolver inmediatamente
            if (Array.isArray(list) && list.length >= 0) {
              return list;
            }
          } catch (err) {
            lastErr = err;
            const status = err.response?.status;
            // En 404/401/403 intentamos con el siguiente endpoint
            if (![404, 401, 403].includes(status)) {
              throw err;
            }
          }
        }
        // Si ninguno funcionó, lanzar el último error
        if (lastErr) throw lastErr;
        // Como respaldo, devolver lista vacía
        return [];
      };

      orderService._ordersInFlight = fetchFn();
      let list;
      try {
        list = await orderService._ordersInFlight;
      } catch (error) {
        if (error.response?.status === 429) {
          await new Promise(res => setTimeout(res, 800));
          orderService._ordersInFlight = fetchFn();
          list = await orderService._ordersInFlight;
        } else {
          throw error;
        }
      } finally {
        orderService._ordersInFlight = null;
      }

      // Normalizar estado para asegurar que siempre exista el campo `estado`
      const normalized = Array.isArray(list)
        ? list.map((o) => {
            const raw = (o?.estado ?? o?.status ?? o?.state ?? o?.order_status ?? '').toString().trim().toLowerCase();
            let estado = 'pendiente';
            if (raw.includes('pend')) estado = 'pendiente';
            else if (raw.includes('acept') || raw.includes('aprob')) estado = 'aprobado';
            else if (raw.includes('rechaz')) estado = 'rechazado';
            else if (raw.includes('entre') || raw.includes('entreg')) estado = 'entregado';
            // Valores como "pagado/paid" se consideran pendientes hasta decisión del admin
            else if (raw.includes('paid') || raw.includes('paga') || raw.includes('pagad')) estado = 'pendiente';
            return { ...o, estado };
          })
        : [];

      orderService._ordersCache = { ts: Date.now(), data: normalized };
      return normalized;
    } catch (error) {
      console.error('Error al obtener pedidos:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 OBTENER PEDIDO POR ID
  // ============================================
  // Endpoint: GET /order/{order_id}
  // Query 3032616
  // ============================================
  getOrderById: async (orderId) => {
    try {
      const response = await storeApi.get(`/order/${orderId}`);
      return response.data;
    } catch (error) {
      console.error('Error al obtener pedido:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 CREAR NUEVO PEDIDO
  // ============================================
  // Endpoint: POST /order
  // Query 3032618
  // ============================================
  createOrder: async (orderData) => {
    try {
      const response = await storeApi.post('/order', orderData);
      return response.data;
    } catch (error) {
      console.error('Error al crear pedido:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ACTUALIZAR PEDIDO
  // ============================================
  // Endpoint: PATCH /order/{order_id}
  // Query 3032619
  // ============================================
  updateOrder: async (orderId, orderData) => {
    try {
      // Normalizar payload para máxima compatibilidad con Xano: enviar `estado` y `status`
      const desired = (orderData?.estado ?? orderData?.status ?? '').toString().trim().toLowerCase();
      let normalizedEstado = desired || 'pendiente';
      if (normalizedEstado.includes('acept') || normalizedEstado.includes('aprob')) normalizedEstado = 'aprobado';
      else if (normalizedEstado.includes('rechaz')) normalizedEstado = 'rechazado';
      else if (normalizedEstado.includes('pend')) normalizedEstado = 'pendiente';

      const payload = { ...orderData, estado: normalizedEstado, status: normalizedEstado };

      const response = await storeApi.patch(`/order/${orderId}`, payload);
      const updated = response.data;

      // Invalidar caché y actualizar item local si existe
      const cached = orderService._ordersCache?.data || [];
      orderService._ordersCache.ts = 0; // fuerza recarga en próxima llamada
      orderService._ordersCache.data = cached.map((o) =>
        o?.id === orderId ? { ...o, ...updated, estado: normalizedEstado, status: normalizedEstado } : o
      );

      return updated;
    } catch (error) {
      console.error('Error al actualizar pedido:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ELIMINAR PEDIDO
  // ============================================
  // Endpoint: DELETE /order/{order_id}
  // Query 3032605
  // ============================================
  deleteOrder: async (orderId) => {
    try {
      const response = await storeApi.delete(`/order/${orderId}`);
      return response.data;
    } catch (error) {
      console.error('Error al eliminar pedido:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ORDER_DETAIL - Obtener detalles
  // ============================================
  // Endpoint: GET /order_detail
  // Query 3032621
  // ============================================
  getOrderDetails: async (params = {}) => {
    try {
      const response = await storeApi.get('/order_detail', { params });
      return response.data;
    } catch (error) {
      console.error('Error al obtener detalles del pedido:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ORDER_DETAIL - Crear detalle
  // ============================================
  // Endpoint: POST /order_detail
  // Query 3032622
  // ============================================
  addOrderDetail: async (orderDetailData) => {
    try {
      const response = await storeApi.post('/order_detail', orderDetailData);
      return response.data;
    } catch (error) {
      console.error('Error al agregar detalle del pedido:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ORDER_DETAIL - Actualizar detalle
  // ============================================
  // Endpoint: PATCH /order_detail/{order_detail_id}
  // Query 3032623
  // ============================================
  updateOrderDetail: async (orderDetailId, data) => {
    try {
      const response = await storeApi.patch(`/order_detail/${orderDetailId}`, data);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar detalle del pedido:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ORDER_DETAIL - Eliminar detalle
  // ============================================
  // Endpoint: DELETE /order_detail/{order_detail_id}
  // Query 3032602
  // ============================================
  deleteOrderDetail: async (orderDetailId) => {
    try {
      const response = await storeApi.delete(`/order_detail/${orderDetailId}`);
      return response.data;
    } catch (error) {
      console.error('Error al eliminar detalle del pedido:', error);
      throw error;
    }
  },
};

export default orderService;

