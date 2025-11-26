import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import orderService from '../../api/orderService';

const ClienteDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { getCartCount, getCartTotal, cart } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      // XANO: Cargar pedidos del usuario
      const params = user?.id ? { user_id: user.id } : {};
      const data = await orderService.getAllOrders(params);
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 bg-light py-4">
      <div className="container" style={{ maxWidth: '1400px', padding: '0 2rem' }}>
        {/* Bienvenida */}
        <div className="card bg-primary text-white mb-4 shadow-lg">
          <div className="card-body p-4">
            <h1 className="display-6 fw-bold mb-2">
              👤 ¡Bienvenido, {user?.nombre}!
            </h1>
            <p className="fs-5 mb-0">
              Panel de Cliente
            </p>
          </div>
        </div>

        {/* Estadísticas Rápidas */}
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card border-primary border-2 shadow">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <small className="text-muted">Mi Carrito</small>
                    <h3 className="fw-bold text-primary mb-0">{getCartCount()} items</h3>
                  </div>
                  <div className="fs-1">🛒</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-info border-2 shadow">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <small className="text-muted">Total Carrito</small>
                    <h3 className="fw-bold text-info mb-0">${getCartTotal().toLocaleString('es-CL')}</h3>
                  </div>
                  <div className="fs-1">💰</div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card border-secondary border-2 shadow">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <small className="text-muted">Mis Pedidos</small>
                    <h3 className="fw-bold text-secondary mb-0">{orders.length}</h3>
                  </div>
                  <div className="fs-1">📦</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Accesos Rápidos */}
        <div className="card shadow-lg mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0 fw-bold">⚡ Accesos Rápidos</h5>
          </div>
          <div className="card-body p-4">
            <div className="row g-3">
              <div className="col-6 col-md-3">
                <Link to="/productos" className="btn btn-outline-primary w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3">
                  <span className="fs-1 mb-2">🏍️</span>
                  <span className="fw-semibold">Ver Catálogo</span>
                </Link>
              </div>
              <div className="col-6 col-md-3">
                <Link to="/carrito" className="btn btn-outline-primary w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3">
                  <span className="fs-1 mb-2">🛒</span>
                  <span className="fw-semibold">Mi Carrito</span>
                </Link>
              </div>
              <div className="col-6 col-md-3">
                <Link to="/mis-pedidos" className="btn btn-outline-primary w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3">
                  <span className="fs-1 mb-2">📦</span>
                  <span className="fw-semibold">Mis Pedidos</span>
                </Link>
              </div>
              <div className="col-6 col-md-3">
                <button className="btn btn-outline-primary w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3" disabled>
                  <span className="fs-1 mb-2">💬</span>
                  <span className="fw-semibold">Soporte</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Mi Perfil */}
          <div className="col-lg-6">
            <div className="card shadow-lg h-100">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0 fw-bold">👤 Mi Perfil</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <small className="text-muted">Nombre Completo</small>
                  <p className="fs-5 fw-bold mb-0">{user?.nombre} {user?.apellido}</p>
                </div>
                <div className="mb-3">
                  <small className="text-muted">Email</small>
                  <p className="fs-6 mb-0">{user?.email}</p>
                </div>
                {user?.direccion && (
                  <div className="mb-3">
                    <small className="text-muted">Dirección</small>
                    <p className="fs-6 mb-0">{user?.direccion}</p>
                  </div>
                )}
                <button className="btn btn-primary w-100 mt-3" disabled aria-disabled="true" title="Temporalmente deshabilitado">
                  ✏️ Editar Perfil (deshabilitado)
                </button>
              </div>
            </div>
          </div>

          {/* Mis Pedidos */}
          <div className="col-lg-6">
            <div className="card shadow-lg h-100">
              <div className="card-header bg-info text-white">
                <h5 className="mb-0 fw-bold">📦 Mis Pedidos Recientes</h5>
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Cargando...</span>
                    </div>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="list-group">
                    {orders.slice(0, 3).map((order) => (
                      <div key={order.id} className="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                          <strong>Pedido #{order.id}</strong>
                          <br />
                          <small className="text-muted">{order.created_at}</small>
                        </div>
                        <div className="text-end">
                          <div className="fw-bold">${order.total.toLocaleString('es-CL')}</div>
                          <span className={`badge ${order.estado === 'entregado' ? 'bg-primary' : 'bg-info'}`}>
                            {order.estado}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div className="text-center mt-3">
                      <Link to="/mis-pedidos" className="btn btn-primary btn-sm fw-semibold">
                        Ver todos mis pedidos
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted">No tienes pedidos aún</p>
                    <Link to="/productos" className="btn btn-primary btn-sm mt-2">
                      Ver Productos
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ClienteDashboard;

