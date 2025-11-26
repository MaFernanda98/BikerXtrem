import { authApi, storeApi } from './axiosConfig';
import productService from './productService';
import orderService from './orderService';

// ============================================
// 📊 SERVICIO DE ESTADÍSTICAS - XANO
// ============================================
// Este servicio maneja todas las estadísticas del sistema
// Conecta con los endpoints de Xano para obtener datos agregados
// ============================================

const statsService = {
  // ============================================
  // 📌 OBTENER ESTADÍSTICAS GENERALES
  // ============================================
  // Combina datos de usuarios, productos y pedidos
  // ============================================
  getGeneralStats: async () => {
    try {
      // Calcular localmente y ser tolerante a fallos: cada sección con su try/catch
      let userStats = { total: 0, activos: 0, inactivos: 0, porRol: { administradores: 0, vendedores: 0, clientes: 0 } };
      let productStats = { total: 0, activos: 0, inactivos: 0, conStock: 0, sinStock: 0, destacados: 0, porCategoria: {} };
      let orderStats = { total: 0, ventasTotales: 0, porEstado: {}, promedioPedido: 0 };

      try { userStats = await statsService.getUserStats(); } catch (e) {
        console.warn('⚠️ statsService.getUserStats falló, usando valores por defecto');
      }
      try { productStats = await statsService.getProductStats(); } catch (e) {
        console.warn('⚠️ statsService.getProductStats falló, usando valores por defecto');
      }
      try { orderStats = await statsService.getOrderStats(); } catch (e) {
        console.warn('⚠️ statsService.getOrderStats falló, usando valores por defecto');
      }

      return {
        usuarios: userStats,
        productos: productStats,
        pedidos: orderStats,
        ventasTotales: orderStats.ventasTotales || 0
      };
    } catch (error) {
      console.error('Error al obtener estadísticas generales:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ESTADÍSTICAS DE USUARIOS
  // ============================================
  getUserStats: async () => {
    try {
      // Calcular localmente desde todos los usuarios para evitar 404s
      const userService = (await import('./userService')).default;
      let users = [];
      try {
        users = await userService.getAllUsers();
      } catch (e) {
        console.warn('⚠️ getAllUsers falló, devolviendo estadísticas vacías');
        users = [];
      }
      
      return {
        total: users.length,
        activos: users.filter(u => u.active !== false).length,
        inactivos: users.filter(u => u.active === false).length,
        porRol: {
          administradores: users.filter(u => u.role_id === 1).length,
          vendedores: users.filter(u => u.role_id === 2).length,
          clientes: users.filter(u => u.role_id === 3).length,
        }
      };
    } catch (error) {
      console.error('Error al obtener estadísticas de usuarios:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ESTADÍSTICAS DE PRODUCTOS
  // ============================================
  getProductStats: async () => {
    try {
      // Calcular localmente desde productos normalizados para evitar 400/429
      const products = await productService.getAllProducts();
      const total = products.length;
      const activos = products.filter(p => p.activo !== false).length;
      const inactivos = products.filter(p => p.activo === false).length;
      const conStock = products.filter(p => (p.stock ?? 0) > 0).length;
      const sinStock = products.filter(p => (p.stock ?? 0) <= 0).length;
      const destacados = products.filter(p => p.destacado === true).length;
      const porCategoria = products.reduce((acc, product) => {
        const cat = product.categoria || 'sin_categoria';
        acc[cat] = (acc[cat] || 0) + 1;
        return acc;
      }, {});

      return { total, activos, inactivos, conStock, sinStock, destacados, porCategoria };
    } catch (error) {
      console.error('Error al obtener estadísticas de productos:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ESTADÍSTICAS DE PEDIDOS
  // ============================================
  getOrderStats: async () => {
    try {
      // Calcular localmente desde pedidos para evitar llamadas extra
      let orders = [];
      try {
        orders = await orderService.getAllOrders();
      } catch (e) {
        console.warn('⚠️ getAllOrders falló, usando lista vacía');
        orders = [];
      }
      const list = Array.isArray(orders) ? orders : [];
      const ventasTotales = list.reduce((total, order) => total + (order.total ?? order.amount ?? 0), 0);
      const porEstado = list.reduce((acc, order) => {
        const estado = order.estado ?? order.status ?? 'sin_estado';
        acc[estado] = (acc[estado] || 0) + 1;
        return acc;
      }, {});
      const promedioPedido = list.length > 0 ? ventasTotales / list.length : 0;

      return { total: list.length, ventasTotales, porEstado, promedioPedido };
    } catch (error) {
      console.error('Error al obtener estadísticas de pedidos:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ESTADÍSTICAS DE VENTAS POR PERÍODO
  // ============================================
  getSalesStats: async (period = 'month') => {
    try {
      const response = await storeApi.get('/order/stats/sales', {
        params: { period }
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener estadísticas de ventas:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 TOP PRODUCTOS MÁS VENDIDOS
  // ============================================
  getTopProducts: async (limit = 10) => {
    try {
      const response = await storeApi.get('/product/stats/top', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener top productos:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ESTADÍSTICAS DE USUARIOS ACTIVOS
  // ============================================
  getActiveUsersStats: async (days = 30) => {
    try {
      const response = await authApi.get('/user/stats/active', {
        params: { days }
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener estadísticas de usuarios activos:', error);
      throw error;
    }
  }
};

export default statsService;
