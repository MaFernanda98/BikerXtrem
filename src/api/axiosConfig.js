import axios from 'axios';

// ============================================
// 🔧 CONFIGURACIÓN DE XANO - INSTRUCCIONES
// ============================================
// 1. Reemplaza BASE_URL con la URL de tu instancia de Xano
// 2. Ejemplo: https://x8ki-letl-twmt.n7.xano.io/api:XXXXXXXX
// 3. AUTH_BASE es para endpoints de autenticación (/auth/login, /auth/signup)
// 4. STORE_BASE es para endpoints de productos y tienda
// ============================================

// ✅ URLS DE XANO (proporcionadas por el usuario)
// Autenticación
const AUTH_BASE = 'https://x8ki-letl-twmt.n7.xano.io/api:Og7-Q6x2';
// Grupo de APIs de tienda/productos (forzar URL directa en todos los entornos)
const STORE_BASE = 'https://x8ki-letl-twmt.n7.xano.io/api:kBRsGVfl';

// Instancia de Axios para autenticación
export const authApi = axios.create({
  baseURL: AUTH_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Instancia de Axios para productos/tienda
export const storeApi = axios.create({
  baseURL: STORE_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============================================
// 📌 INTERCEPTOR PARA AGREGAR TOKEN AUTOMÁTICAMENTE
// ============================================
// Este interceptor agrega el token JWT a todas las peticiones
// que requieran autenticación
// ============================================

const addAuthToken = (config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

// Aplicar interceptor a ambas instancias
authApi.interceptors.request.use(addAuthToken, (error) => Promise.reject(error));
storeApi.interceptors.request.use(addAuthToken, (error) => Promise.reject(error));

// ============================================
// 📌 INTERCEPTOR PARA MANEJO DE ERRORES
// ============================================
// Interceptor de respuesta para manejar errores globalmente
const handleResponseError = (error) => {
  if (error.response) {
    // El servidor respondió con un código de error
    switch (error.response.status) {
      case 401:
        // Token inválido o credenciales incorrectas
        // Evitar redirección automática si estamos en el flujo de login
        try {
          const reqUrl = (error.config && error.config.url) ? String(error.config.url) : '';
          const onLoginPage = typeof window !== 'undefined' && window.location && window.location.pathname === '/login';
          const isLoginRequest = reqUrl.includes('/auth/login');

          // Limpiar token/usuario
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');

          // Solo redirigir si no es el request de login y no estamos ya en /login
          if (!isLoginRequest && !onLoginPage) {
            window.location.href = '/login';
          }
        } catch (_) {
          // Si algo falla en la detección, no bloquear la propagación del error
        }
        break;
      case 403:
        console.error('Acceso denegado');
        break;
      case 404:
        console.error('Recurso no encontrado');
        break;
      case 500:
        console.error('Error del servidor');
        break;
      default:
        console.error('Error en la petición:', error.response.data);
    }
  } else if (error.request) {
    // La petición se hizo pero no hubo respuesta
    console.error('No se recibió respuesta del servidor');
  } else {
    // Algo sucedió al configurar la petición
    console.error('Error:', error.message);
  }
  return Promise.reject(error);
};

authApi.interceptors.response.use((response) => response, handleResponseError);
storeApi.interceptors.response.use((response) => response, handleResponseError);

// Exportar las URLs base para uso directo si es necesario
export { AUTH_BASE, STORE_BASE };

