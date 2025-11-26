import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import AdminDashboard from '../components/dashboards/AdminDashboard';
import VendedorDashboard from '../components/dashboards/VendedorDashboard';
import ClienteDashboard from '../components/dashboards/ClienteDashboard';

const Dashboard = () => {
  const { user, hasPermission } = useAuth();
  const { getCartCount, getCartTotal } = useCart();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Renderizar dashboard según rol
  const renderDashboardByRole = () => {
    console.log('🔍 DEBUG Dashboard - Usuario completo:', user);
    console.log('🔍 DEBUG Dashboard - Rol detectado:', user.rol);
    
    if (user.rol === 'administrador' || user.rol === 'admin') {
      console.log('✅ Renderizando AdminDashboard');
      return <AdminDashboard />;
    }
    console.log('✅ Renderizando ClienteDashboard');
    return <ClienteDashboard />;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      {renderDashboardByRole()}
      <Footer />
    </div>
  );
};

export default Dashboard;

