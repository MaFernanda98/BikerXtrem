import React, { useState } from 'react';
import logoImg from '../assets/images/logo/Logo Biker Extreme.jpg';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Header = () => {
  const { user, logout, hasPermission } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white/95 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b-2 border-primary-100">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <img
              src={logoImg}
              alt="Logo BikerXtrem"
              className="w-12 h-12 object-cover rounded-full shadow-lg group-hover:shadow-xl transition-all group-hover:scale-110"
            />
            <div className="flex flex-col">
              <h1 className="text-3xl font-bold" style={{ color: '#0d47a1' }}>
                BikerXtrem
              </h1>
              <span className="text-xs font-medium" style={{ color: '#0277bd' }}>
                Equipamiento Premium
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 flex-1 justify-end">
            <Link
              to="/"
              className="text-gray-700 hover:text-primary-600 font-medium transition-all hover:scale-105"
            >
              Home
            </Link>
            <Link
              to="/productos"
              className="text-gray-700 hover:text-primary-600 font-medium transition-all hover:scale-105"
            >
              Productos
            </Link>
            
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-gray-700 hover:text-primary-600 font-medium transition-all hover:scale-105"
                >
                  Dashboard
                </Link>
                
                {hasPermission('vendedor') && (
                  <Link
                    to="/productos/agregar"
                    className="text-gray-700 hover:text-primary-600 font-medium transition-all hover:scale-105"
                  >
                    ➕ Agregar
                  </Link>
                )}
                
                {hasPermission('administrador') && (
                  <Link
                    to="/admin"
                    className="text-gray-700 hover:text-primary-600 font-medium transition-all hover:scale-105"
                  >
                    ⚙️ Admin
                  </Link>
                )}

                <div className="flex items-center space-x-3 pl-4 border-l-2 border-gray-200">
                  <span className="text-gray-700 font-medium">
                    👤 {user.nombre}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="btn btn-danger px-4 py-2 fw-semibold"
                    style={{ borderRadius: '25px' }}
                  >
                    🚪 Salir
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Login con ícono solamente */}
                <Link
                  to="/login"
                  className="btn btn-outline-primary rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: '42px', height: '42px' }}
                  title="Iniciar sesión"
                >
                  <span>👤</span>
                </Link>
              </>
            )}
            
            {/* Carrito - Lo más a la derecha */}
            <Link
              to="/carrito"
              className="relative btn btn-primary d-flex align-items-center justify-content-center position-relative ms-3"
              style={{ width: '50px', height: '50px', borderRadius: '50%', fontSize: '1.5rem' }}
              title="Ver carrito"
            >
              <span>🛒</span>
              {getCartCount() > 0 && (
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                  {getCartCount()}
                </span>
              )}
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden flex flex-col space-y-1"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span className="w-6 h-0.5 bg-primary-600"></span>
            <span className="w-6 h-0.5 bg-primary-600"></span>
            <span className="w-6 h-0.5 bg-primary-600"></span>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link
              to="/"
              className="block text-gray-700 hover:text-primary-600 font-medium py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/productos"
              className="block text-gray-700 hover:text-primary-600 font-medium py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Productos
            </Link>
            
            {/* Carrito - SIEMPRE visible */}
            <Link
              to="/carrito"
              className="block text-gray-700 hover:text-primary-600 font-medium py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              🛒 Carrito ({getCartCount()})
            </Link>
            
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="block text-gray-700 hover:text-primary-600 font-medium py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left text-red-600 font-medium py-2"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block text-gray-700 hover:text-primary-600 font-medium py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  👤 Iniciar Sesión
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;

