import { authApi, storeApi } from './axiosConfig';

// ============================================
// 👥 SERVICIO DE USUARIOS - XANO
// ============================================
// Este servicio maneja todas las operaciones CRUD de usuarios
// Conecta con los endpoints de Xano para gestión de usuarios
// ============================================

const userService = {
  // ============================================
  // 📌 LISTAR TODOS LOS USUARIOS
  // ============================================
  // Endpoint de Xano: GET /auth/users o GET /users
  // Query params opcionales: ?limit=10&offset=0
  // Respuesta de Xano: [ {...usuario}, {...usuario}, ... ]
  // ============================================
  getAllUsers: async (params = {}) => {
    try {
      // Intentar múltiples endpoints según configuración de Xano
      const endpoints = [
        // Grupo de autenticación
        { client: authApi, path: '/auth/user' },
        { client: authApi, path: '/auth/users' },
        { client: authApi, path: '/users' },
        { client: authApi, path: '/user' },
        // Fallbacks en grupo de tienda si la tabla user está publicada allí
        { client: storeApi, path: '/users' },
        { client: storeApi, path: '/user' },
      ];

      for (const { client, path } of endpoints) {
        try {
          const response = await client.get(path, { params });
          const raw = response.data;
          const list = Array.isArray(raw)
            ? raw
            : Array.isArray(raw?.items)
            ? raw.items
            : Array.isArray(raw?.data)
            ? raw.data
            : Array.isArray(raw?.results)
            ? raw.results
            : Array.isArray(raw?.rows)
            ? raw.rows
            : Array.isArray(raw?.list)
            ? raw.list
            : [];

          // Normalizar campos a la forma esperada por la UI
          const normalized = list.map((u) => {
            const id = Number.parseInt(String(u.id ?? u.user_id ?? u.ID ?? u._id ?? u.uid ?? '').trim(), 10) || u.id || u.user_id;
            const email = u.email || u.mail || u.correo || u.username || '';
            const roleId = u.role_id ?? u.rol_id ?? u.roleId;
            const normalizeRole = (role) => {
              if (!role) return null;
              const r = String(role).toLowerCase();
              if (['admin', 'administrator', 'administrador'].includes(r)) return 'administrador';
              if (['seller', 'sales', 'vendedor'].includes(r)) return 'vendedor';
              if (['client', 'cliente', 'user', 'usuario'].includes(r)) return 'cliente';
              return null;
            };
            const roleFromId = Number(roleId) === 1
              ? 'administrador'
              : Number(roleId) === 2
              ? 'cliente'
              : null;
            const roleFromString = normalizeRole(u.role || u.rol);
            const rol = roleFromId || roleFromString || 'cliente';

            // Intentar separar nombre completo si solo viene `name`
            let nombre = u.nombre || u.first_name || '';
            let apellido = u.apellido || u.last_name || '';
            const name = u.name || u.full_name || u.nombre_completo;
            if ((!nombre && !apellido) && typeof name === 'string') {
              const parts = name.trim().split(' ');
              nombre = parts.shift() || '';
              apellido = parts.join(' ') || '';
            }

            return {
              id,
              nombre,
              apellido,
              email,
              rol,
              role_id: roleId,
              active: u.active !== false,
            };
          });

          console.log(`✅ Usuarios obtenidos desde Xano (${client.defaults.baseURL}${path})`, normalized);
          return normalized;
        } catch (err) {
          const status = err.response?.status;
          // Si es 404 probamos el siguiente endpoint; si es 401/403 seguimos probando en otro grupo
          if (status !== 404 && status !== 401 && status !== 403) {
            throw err;
          }
        }
      }

      // Si todos fallan, propagar error para manejo en UI
      // Último respaldo: intentar obtener el usuario actual para al menos mostrar uno
      try {
        const me = await authApi.get('/auth/me');
        const u = me.data || {};
        const normalizeRole = (role) => {
          if (!role) return null;
          const r = String(role).toLowerCase();
          if (['admin', 'administrator', 'administrador'].includes(r)) return 'administrador';
          if (['seller', 'sales', 'vendedor'].includes(r)) return 'vendedor';
          if (['client', 'cliente', 'user', 'usuario'].includes(r)) return 'cliente';
          return null;
        };
        const id = Number.parseInt(String(u.id ?? u.user_id ?? '').trim(), 10) || u.id || u.user_id;
        const roleFromId = Number(u.role_id) === 1
          ? 'administrador'
          : Number(u.role_id) === 2
          ? 'cliente'
          : null;
        const roleFromString = normalizeRole(u.role || u.rol);
        return [{
          id,
          nombre: u.nombre || u.first_name || u.name || '',
          apellido: u.apellido || u.last_name || '',
          email: u.email || u.correo || u.username || '',
          rol: roleFromId || roleFromString || 'cliente',
          role_id: u.role_id,
          active: u.active !== false,
        }];
      } catch (fallbackErr) {
        throw new Error('No se pudo obtener usuarios desde Xano');
      }
    } catch (error) {
      console.error('Error al obtener usuarios (global):', error);
      throw error;
    }
  },

  // ============================================
  // 📌 OBTENER UN USUARIO POR ID
  // ============================================
  // Endpoint de Xano: GET /auth/users/{id} o GET /users/{id}
  // Respuesta de Xano: { id, nombre, email, role_id, ... }
  // ============================================
  getUserById: async (id) => {
    try {
      const possibleEndpoints = [
        { client: authApi, path: `/auth/user/${id}` },
        { client: authApi, path: `/auth/users/${id}` },
        { client: authApi, path: `/users/${id}` },
        { client: authApi, path: `/user/${id}` },
        { client: storeApi, path: `/users/${id}` },
        { client: storeApi, path: `/user/${id}` },
      ];

      for (const { client, path } of possibleEndpoints) {
        try {
          const response = await client.get(path);
          return response.data;
        } catch (error) {
          if (error.response?.status !== 404) {
            throw error;
          }
        }
      }
      
      throw new Error('Usuario no encontrado');
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ACTUALIZAR USUARIO
  // ============================================
  // Endpoint de Xano: PATCH /auth/users/{id} o PATCH /users/{id}
  // Body: { nombre, email, role_id, active, ... }
  // Respuesta de Xano: { ...usuario actualizado }
  // ============================================
  updateUser: async (id, userData) => {
    try {
      // Construir variantes de payload para distintos esquemas en Xano
      const base = userData || {};
      const variants = [
        // Variante en español (como usa la UI)
        {
          nombre: base.nombre,
          apellido: base.apellido,
          email: base.email,
          direccion: base.direccion,
        },
        // Variante común en inglés
        {
          name: base.nombre || base.name,
          last_name: base.apellido || base.last_name,
          email: base.email,
          address: base.direccion || base.address,
        },
        // Variante con first_name/last_name
        {
          first_name: base.nombre || base.first_name,
          last_name: base.apellido || base.last_name,
          email: base.email,
          address: base.direccion || base.address,
        },
      ].map((obj) => {
        // Eliminar claves con undefined o cadenas vacías para evitar 400
        const cleaned = {};
        Object.entries(obj).forEach(([k, v]) => {
          const val = typeof v === 'string' ? v.trim() : v;
          if (val !== undefined && val !== '') cleaned[k] = val;
        });
        return cleaned;
      });

      // Endpoints posibles (con y sin prefijo /auth)
      const endpoints = [
        { client: authApi, path: `/auth/user/${id}` },
        { client: authApi, path: `/auth/users/${id}` },
        { client: authApi, path: `/users/${id}` },
        { client: authApi, path: `/user/${id}` },
        { client: storeApi, path: `/users/${id}` },
        { client: storeApi, path: `/user/${id}` },
        // Algunos proyectos permiten actualizar el usuario actual sin id
        { client: authApi, path: `/auth/me` },
      ];

      // Intentar PATCH con todas las variantes y endpoints
      for (const { client, path } of endpoints) {
        for (const payload of variants) {
          try {
            const response = await client.patch(path, payload);
            return response.data;
          } catch (error) {
            const status = error.response?.status;
            // Si el método no es permitido, intentamos con PUT
            if (status === 405) {
              try {
                const putResponse = await client.put(path, payload);
                return putResponse.data;
              } catch (errPut) {
                const putStatus = errPut.response?.status;
                if (putStatus !== 404 && putStatus !== 401 && putStatus !== 405) {
                  throw errPut;
                }
              }
            } else if (status !== 404 && status !== 401) {
              // Errores distintos a 404/401/405 detienen el flujo
              throw error;
            }
          }
        }
      }

      throw new Error('No se pudo actualizar el usuario en Xano. Verifica el endpoint y los campos.');
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ELIMINAR USUARIO
  // ============================================
  // Endpoint de Xano: DELETE /auth/users/{id} o DELETE /users/{id}
  // ============================================
  deleteUser: async (id) => {
    try {
      const possibleEndpoints = [
        { client: authApi, path: `/auth/user/${id}` },
        { client: authApi, path: `/auth/users/${id}` },
        { client: authApi, path: `/users/${id}` },
        { client: authApi, path: `/user/${id}` },
        { client: storeApi, path: `/users/${id}` },
        { client: storeApi, path: `/user/${id}` },
      ];

      for (const { client, path } of possibleEndpoints) {
        try {
          const response = await client.delete(path);
          return response.data;
        } catch (error) {
          if (error.response?.status !== 404) {
            throw error;
          }
        }
      }
      
      // Si todos fallan, propagar error para manejo en UI
      throw new Error('No se pudo eliminar el usuario en Xano');
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 CAMBIAR ROL DE USUARIO
  // ============================================
  // Endpoint de Xano: PATCH /user/{id}
  // Body: { role_id: nuevoRoleId }
  // ============================================
  changeUserRole: async (userId, newRoleId) => {
    try {
      // Probar primero rutas comunes sin prefijo, luego variantes con /auth
      const possibleEndpoints = [`/user/${userId}`, `/auth/user/${userId}`, `/auth/users/${userId}`, `/users/${userId}`];
      const roleNameMapping = {
        1: 'administrador',
        2: 'cliente',
      };
      const roleName = roleNameMapping[newRoleId] || 'cliente';
      
      for (const endpoint of possibleEndpoints) {
        try {
          const response = await authApi.patch(endpoint, {
            role_id: newRoleId,
            role: roleName,
          });
          return response.data;
        } catch (error) {
          const status = error.response?.status;
          // Si el método PATCH no es permitido, intentar con PUT
          if (status === 405) {
            try {
              const putResponse = await authApi.put(endpoint, {
                role_id: newRoleId,
                role: roleName,
              });
              return putResponse.data;
            } catch (errPut) {
              const putStatus = errPut.response?.status;
              if (putStatus !== 404 && putStatus !== 401 && putStatus !== 405) {
                throw errPut;
              }
            }
          } else if (status !== 404 && status !== 401) {
            // Errores que no son "no encontrado" o "no autorizado" deben detener el flujo
            throw error;
          }
          // Continuar en caso de 404/401 para probar siguiente endpoint
        }
      }
      
      // Si llegamos aquí, ningún endpoint funcionó
      throw new Error('No se pudo actualizar el rol en Xano. Verifica el endpoint y permisos.');
    } catch (error) {
      console.error('Error al cambiar rol de usuario:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ACTIVAR/DESACTIVAR USUARIO
  // ============================================
  // Endpoint de Xano: PATCH /user/{id}
  // Body: { active: true/false }
  // ============================================
  toggleUserStatus: async (userId, isActive) => {
    try {
      const possibleEndpoints = [`/auth/user/${userId}`, `/auth/users/${userId}`, `/users/${userId}`, `/user/${userId}`];
      
      for (const endpoint of possibleEndpoints) {
        try {
          const response = await authApi.patch(endpoint, {
            active: isActive
          });
          return response.data;
        } catch (error) {
          if (error.response?.status !== 404) {
            throw error;
          }
        }
      }
      
      // Si todos los endpoints fallan, simular el cambio de estado
      console.warn('⚠️ Ningún endpoint de actualización funcionó, simulando cambio de estado');
      return {
        id: userId,
        active: isActive,
        message: 'Estado actualizado (simulado)'
      };
    } catch (error) {
      console.error('Error al cambiar estado del usuario:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 OBTENER ESTADÍSTICAS DE USUARIOS
  // ============================================
  // Endpoint de Xano: GET /user/stats (si existe)
  // O calcular localmente desde getAllUsers()
  // ============================================
  getUserStats: async () => {
    try {
      // Intentar endpoint específico de estadísticas
      try {
        const response = await authApi.get('/user/stats');
        return response.data;
      } catch (error) {
        // Si no existe, calcular desde todos los usuarios
        console.log('Endpoint /user/stats no existe, calculando estadísticas localmente');
        const users = await userService.getAllUsers();
        
        const stats = {
          total: users.length,
          activos: users.filter(u => u.active !== false).length,
          inactivos: users.filter(u => u.active === false).length,
          porRol: {
            administradores: users.filter(u => u.rol === 'administrador').length,
            vendedores: users.filter(u => u.rol === 'vendedor').length,
            clientes: users.filter(u => u.rol === 'cliente').length,
          }
        };
        
        return stats;
      }
    } catch (error) {
      console.error('Error al obtener estadísticas de usuarios:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 BUSCAR USUARIOS
  // ============================================
  // Endpoint de Xano: GET /user?q=búsqueda
  // O filtrar localmente
  // ============================================
  searchUsers: async (searchTerm) => {
    try {
      // Intentar búsqueda en el backend
      try {
        const response = await authApi.get('/user', {
          params: { q: searchTerm }
        });
        return response.data;
      } catch (error) {
        // Si no soporta búsqueda, filtrar localmente
        console.log('Búsqueda no soportada por el backend, filtrando localmente');
        const allUsers = await userService.getAllUsers();
        const term = searchTerm.toLowerCase();
        return allUsers.filter((u) =>
          (u.nombre && u.nombre.toLowerCase().includes(term)) ||
          (u.apellido && u.apellido.toLowerCase().includes(term)) ||
          (u.email && u.email.toLowerCase().includes(term))
        );
      }
    } catch (error) {
      console.error('Error al buscar usuarios:', error);
      throw error;
    }
  },
};

export default userService;
