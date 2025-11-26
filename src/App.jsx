import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ProductProvider } from './context/ProductContext'
import { UserProvider } from './context/UserContext'
import ProtectedRoute from './components/ProtectedRoute'

// Páginas
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import AddProduct from './pages/AddProduct'
import EditProduct from './pages/EditProduct'
import Profile from './pages/Profile'
import Cart from './pages/Cart'
import AdminPanel from './pages/AdminPanel'
import Home from './pages/Home'
import MyOrders from './pages/MyOrders'

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ProductProvider>
          <UserProvider>
            <div className="min-h-screen bg-gray-50">
          <Routes>
            {/* Rutas públicas */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Rutas públicas - Catálogo y Carrito */}
            <Route path="/productos" element={<Products />} />
            <Route path="/productos/:id" element={<ProductDetail />} />
            <Route path="/carrito" element={<Cart />} />
            
            {/* Rutas protegidas - Usuarios autenticados */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/perfil" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/mis-pedidos" element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            } />
            
            {/* Rutas protegidas - Solo administradores */}
            <Route path="/productos/agregar" element={
              <ProtectedRoute requiredRole="administrador">
                <AddProduct />
              </ProtectedRoute>
            } />
            
            <Route path="/productos/editar/:id" element={
              <ProtectedRoute requiredRole="administrador">
                <EditProduct />
              </ProtectedRoute>
            } />
            
            {/* Rutas protegidas - Solo administradores */}
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="administrador">
                <AdminPanel />
              </ProtectedRoute>
            } />
            
            {/* Ruta por defecto */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          {/* Notificaciones Toast */}
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
            </div>
          </UserProvider>
        </ProductProvider>
      </CartProvider>
    </AuthProvider>
  )
}

export default App

