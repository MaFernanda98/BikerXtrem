import { authApi } from './axiosConfig';

// Normalizar rol desde diferentes formatos
const normalizeRole = (role) => {
  if (!role) return null;
  const r = String(role).toLowerCase();
  if (['admin', 'administrator', 'administrador'].includes(r)) return 'administrador';
  if (['seller', 'sales', 'vendedor'].includes(r)) return 'vendedor';
  if (['client', 'cliente', 'user', 'usuario'].includes(r)) return 'cliente';
  return null;
};

// ============================================
// 🔐 SERVICIO DE AUTENTICACIÓN - XANO
// ============================================
// Este servicio maneja todas las operaciones de autenticación
// Conecta con los endpoints de Xano para login y registro
// Decodifica el JWT para extraer el rol del usuario
// ============================================

const authService = {
  // ============================================
  // 📌 LOGIN DE USUARIO
  // ============================================
  // Endpoint de Xano: POST /auth/login
  // Body esperado: { email: string, password: string }
  // Respuesta de Xano: { authToken: string, user: {...} }
  // ============================================
  login: async (email, password) => {
    try {
      // ✅ XANO: Endpoint configurado
      const response = await authApi.post('/auth/login', {
        email,
        password,
      });

      // ✅ XANO: Guarda el token de autenticación
      const authToken = response.data.authToken || response.data.token || response.data.jwt;

      // Guardar token inmediatamente para habilitar /auth/me
      if (authToken) {
        localStorage.setItem('authToken', authToken);
      }

      // 🔄 Siempre obtener perfil fresco desde /auth/me para asegurar rol correcto
      const userResponse = await authApi.get('/auth/me');
      const userData = userResponse.data;
      const roleFromId = Number(userData.role_id) === 1
        ? 'administrador'
        : Number(userData.role_id) === 2
        ? 'cliente'
        : null;
      const roleFromString = normalizeRole(userData.role || userData.rol);
      const userRole = roleFromId || roleFromString || 'cliente';
      const user = { ...userData, rol: userRole };

      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }

      return { authToken, user };
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  },
  
  // ============================================
  // 📌 OBTENER PERFIL DEL USUARIO (GET /auth/me)
  // ============================================
  // Consulta el endpoint de Xano para traer el usuario actual
  // y normaliza el rol a valores del cliente: 'administrador' | 'cliente'
  getMe: async () => {
    try {
      const userResponse = await authApi.get('/auth/me');
      const userData = userResponse.data;
      const roleFromId = Number(userData.role_id) === 1
        ? 'administrador'
        : Number(userData.role_id) === 2
        ? 'cliente'
        : null;
      const roleFromString = normalizeRole(userData.role || userData.rol);
      const userRole = roleFromId || roleFromString || 'cliente';
      const normalizedUser = { ...userData, rol: userRole };

      // Guardar sincronizado en localStorage
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      return normalizedUser;
    } catch (error) {
      console.error('Error al consultar /auth/me:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 REGISTRO DE USUARIO
  // ============================================
  // Endpoint de Xano: POST /auth/signup
  // Body esperado: { nombre, apellido, email, password, direccion }
  // Respuesta de Xano: { authToken: string, user: {...} }
  // ============================================
  register: async (userData) => {
    try {
      const response = await authApi.post('/auth/signup', userData);

      // Xano puede devolver: { authToken, user } o solo el usuario con el token
      const authToken = response.data.authToken || response.data.token || response.data.jwt;
      let user = response.data.user || response.data;

      // Mapear role_id a rol legible si existe
      if (user && !user.rol) {
        const roleFromId = Number(user.role_id) === 1
          ? 'administrador'
          : Number(user.role_id) === 2
          ? 'cliente'
          : null;
        const roleFromString = normalizeRole(user.role || user.rol);
        user.rol = roleFromId || roleFromString || 'cliente';
      }

      if (authToken) {
        localStorage.setItem('authToken', authToken);
      }
      
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }

      return { authToken, user };
    } catch (error) {
      console.error('Error en registro:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 LOGOUT DE USUARIO
  // ============================================
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('carrito');
  },

  // ============================================
  // 📌 OBTENER USUARIO ACTUAL
  // ============================================
  getCurrentUser: () => {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr || userStr === 'undefined' || userStr === 'null') {
        return null;
      }
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Error al obtener usuario del localStorage:', error);
      localStorage.removeItem('user');
      return null;
    }
  },

  // ============================================
  // 📌 VERIFICAR SI ESTÁ AUTENTICADO
  // ============================================
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },

  // ============================================
  // 📌 OBTENER TOKEN
  // ============================================
  getToken: () => {
    return localStorage.getItem('authToken');
  },
};

export default authService;

