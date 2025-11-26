import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '../api/authService';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Jerarquía de roles para verificación de permisos
  const roleHierarchy = {
    cliente: 1,
    vendedor: 2,
    administrador: 3,
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      // Limpiar localStorage corrupto y cargar usuario
      try {
        // Limpiar datos corruptos
        const userStr = localStorage.getItem('user');
        if (userStr === 'undefined' || userStr === 'null') {
          localStorage.removeItem('user');
          localStorage.removeItem('authToken');
        }
        
        const token = localStorage.getItem('authToken');
        const currentUser = authService.getCurrentUser();

        // Si hay token, sincronizar siempre con /auth/me para asegurar rol correcto
        if (token) {
          try {
            const meUser = await authService.getMe();
            setUser(meUser);
          } catch (error) {
            console.error('Fallo al sincronizar /auth/me:', error);
            // Si falla, usar el usuario local si existe
            if (currentUser) {
              const normalizeRole = (role) => {
                if (!role) return null;
                const r = String(role).toLowerCase();
                if (['admin', 'administrator', 'administrador'].includes(r)) return 'administrador';
                if (['seller', 'sales', 'vendedor'].includes(r)) return 'vendedor';
                if (['client', 'cliente', 'user', 'usuario'].includes(r)) return 'cliente';
                return null;
              };
              const roleFromId = Number(currentUser.role_id) === 1
                ? 'administrador'
                : Number(currentUser.role_id) === 2
                ? 'cliente'
                : null;
              const roleFromString = normalizeRole(currentUser.role || currentUser.rol);
              const normalizedUser = { ...currentUser, rol: roleFromId || roleFromString || 'cliente' };
              setUser(normalizedUser);
            }
          }
        } else if (currentUser) {
          // Sin token: normalizar lo almacenado
          const normalizeRole = (role) => {
            if (!role) return null;
            const r = String(role).toLowerCase();
            if (['admin', 'administrator', 'administrador'].includes(r)) return 'administrador';
            if (['seller', 'sales', 'vendedor'].includes(r)) return 'vendedor';
            if (['client', 'cliente', 'user', 'usuario'].includes(r)) return 'cliente';
            return null;
          };
          const roleFromId = Number(currentUser.role_id) === 1
            ? 'administrador'
            : Number(currentUser.role_id) === 2
            ? 'cliente'
            : null;
          const roleFromString = normalizeRole(currentUser.role || currentUser.rol);
          const normalizedUser = { ...currentUser, rol: roleFromId || roleFromString || 'cliente' };
          setUser(normalizedUser);
        }
      } catch (error) {
        console.error('Error al cargar usuario:', error);
        localStorage.clear();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await authService.login(email, password);
      console.log('🔍 AuthContext - Respuesta de login:', JSON.stringify(data, null, 2));
      
      // Xano puede devolver el usuario de diferentes formas
      const userData = data.user || data;
      
      console.log('🔍 AuthContext - Usuario a guardar:', JSON.stringify(userData, null, 2));
      console.log('🔍 AuthContext - Rol del usuario:', userData.rol);
      
      setUser(userData);
      
      // Mostrar mensaje personalizado según el rol
      const roleName = userData.rol === 'administrador' ? 'Administrador' : 
                       userData.rol === 'vendedor' ? 'Vendedor' : 'Cliente';
      
      toast.success(`¡Bienvenido ${roleName}, ${userData.nombre || userData.email || 'Usuario'}!`);
      
      // IMPORTANTE: Devolver el objeto completo con el usuario
      return { user: userData, authToken: data.authToken };
    } catch (error) {
      console.error('Error completo en login:', error);
      // No mostrar toast aquí para evitar duplicados; la vista de Login maneja el mensaje
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const data = await authService.register(userData);
      console.log('Respuesta de registro:', data); // Debug
      
      // Xano puede devolver el usuario de diferentes formas
      const user = data.user || data;
      
      setUser(user);
      toast.success(`¡Registro exitoso! Bienvenido ${user.nombre || ''}!`);
      return data;
    } catch (error) {
      console.error('Error completo en registro:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error al registrar usuario';
      toast.error(errorMessage);
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    toast.success('Sesión cerrada correctamente');
  };

  const hasPermission = (requiredRole) => {
    if (!user) return false;
    
    const userRoleLevel = roleHierarchy[user.rol] || 0;
    const requiredRoleLevel = roleHierarchy[requiredRole] || 0;
    
    return userRoleLevel >= requiredRoleLevel;
  };

  const isAuthenticated = () => {
    return !!user && authService.isAuthenticated();
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    hasPermission,
    isAuthenticated,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;

