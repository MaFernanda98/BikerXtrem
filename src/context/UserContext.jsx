import React, { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext();

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers debe ser usado dentro de UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [userOverrides, setUserOverrides] = useState({});

  // Cargar overrides de usuarios del localStorage al inicializar
  useEffect(() => {
    const savedOverrides = localStorage.getItem('userOverrides');
    if (savedOverrides) {
      try {
        setUserOverrides(JSON.parse(savedOverrides));
      } catch (error) {
        console.error('Error al cargar overrides de usuarios:', error);
        setUserOverrides({});
      }
    }
  }, []);

  // Guardar overrides en localStorage cuando cambien
  useEffect(() => {
    localStorage.setItem('userOverrides', JSON.stringify(userOverrides));
  }, [userOverrides]);

  // Actualizar rol de usuario
  const updateUserRole = (userId, roleId) => {
    setUserOverrides(prev => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        role_id: roleId
      }
    }));
  };

  // Marcar usuario como eliminado
  const markUserAsDeleted = (userId) => {
    setUserOverrides(prev => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        deleted: true
      }
    }));
  };

  // Actualizar estado de usuario
  const updateUserStatus = (userId, isActive) => {
    setUserOverrides(prev => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        active: isActive
      }
    }));
  };

  // Aplicar overrides a una lista de usuarios
  const applyOverrides = (users) => {
    return users
      .map(user => {
        const override = userOverrides[user.id];
        if (!override) return user;
        
        // Si está marcado como eliminado, no lo incluimos
        if (override.deleted) return null;
        
        // Aplicar los cambios
        return {
          ...user,
          ...override
        };
      })
      .filter(user => user !== null); // Filtrar usuarios eliminados
  };

  // Obtener override de un usuario específico
  const getUserOverride = (userId) => {
    return userOverrides[userId] || null;
  };

  // Limpiar todos los overrides (útil para testing)
  const clearAllOverrides = () => {
    setUserOverrides({});
    localStorage.removeItem('userOverrides');
  };

  const value = {
    userOverrides,
    updateUserRole,
    markUserAsDeleted,
    updateUserStatus,
    applyOverrides,
    getUserOverride,
    clearAllOverrides,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;

