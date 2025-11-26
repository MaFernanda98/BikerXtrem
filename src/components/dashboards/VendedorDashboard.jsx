import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import productService from '../../api/productService';
import orderService from '../../api/orderService';

const VendedorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProductos: 0,
    totalVentas: 0,
    pedidosPendientes: 0,
    comisiones: 0,
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVendedorData();
  }, []);

  const loadVendedorData = async () => {
    setLoading(true);
    try {
      // 🚨 XANO: Cargar productos del vendedor
      // const products = await productService.getAllProducts({ vendedor_id: user.id });
      // setRecentProducts(products.slice(0, 5));
      
      // 🚨 XANO: Cargar pedidos relacionados
      // const orders = await orderService.getAllOrders({ vendedor_id: user.id });
      // setRecentOrders(orders.slice(0, 5));
      
      // Mock data
      setRecentProducts([
        { id: 1, nombre: 'Casco AGV', precio: 120000, stock: 15 },
        { id: 2, nombre: 'Chaqueta Dainese', precio: 180000, stock: 8 },
      ]);
      
      setRecentOrders([
        { id: 1, total: 240000, estado: 'pendiente', created_at: '2024-10-15' },
      ]);
      
      setStats({
        totalProductos: 15,
        totalVentas: 1200000,
        pedidosPendientes: 3,
        comisiones: 180000,
      });
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 bg-light py-4">
      <div className="container" style={{ maxWidth: '1400px', padding: '0 2rem' }}>
        {/* Header Vendedor */}
        <div className="card bg-info text-white mb-4 shadow-lg">
          <div className="card-body p-4">
            <h1 className="display-6 fw-bold mb-2">
              🏪 Panel de Vendedor
            </h1>
            <p className="fs-5 mb-0">
              Bienvenido, {user?.nombre} - Gestiona tus productos y ventas
            </p>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="card border-primary border-2 shadow hover-shadow">
              <div className="card-body text-center">
                <div className="fs-1 mb-2">📦</div>
                <h3 className="fw-bold text-primary">{stats.totalProductos}</h3>
                <small className="text-muted">Mis Productos</small>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-info border-2 shadow hover-shadow">
              <div className="card-body text-center">
                <div className="fs-1 mb-2">💰</div>
                <h3 className="fw-bold text-info">${stats.totalVentas.toLocaleString('es-CL')}</h3>
                <small className="text-muted">Ventas Totales</small>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-secondary border-2 shadow hover-shadow">
              <div className="card-body text-center">
                <div className="fs-1 mb-2">🔔</div>
                <h3 className="fw-bold text-secondary">{stats.pedidosPendientes}</h3>
                <small className="text-muted">Pedidos Pendientes</small>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card border-primary border-2 shadow hover-shadow" style={{borderColor: '#0277bd !important'}}>
              <div className="card-body text-center">
                <div className="fs-1 mb-2">💵</div>
                <h3 className="fw-bold" style={{color: '#0277bd'}}>${stats.comisiones.toLocaleString('es-CL')}</h3>
                <small className="text-muted">Mis Comisiones</small>
              </div>
            </div>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="card shadow-lg mb-4">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0 fw-bold">⚡ Acciones Rápidas</h5>
          </div>
          <div className="card-body p-4">
            <div className="row g-3">
              <div className="col-md-4">
                <Link to="/productos/agregar" className="btn btn-primary w-100 py-3">
                  <span className="fs-3">➕</span>
                  <br />
                  <span className="fw-bold">Agregar Producto</span>
                </Link>
              </div>
              <div className="col-md-4">
                <Link to="/productos" className="btn btn-info w-100 py-3">
                  <span className="fs-3">📦</span>
                  <br />
                  <span className="fw-bold">Mis Productos</span>
                </Link>
              </div>
              <div className="col-md-4">
                <button className="btn btn-secondary w-100 py-3" disabled>
                  <span className="fs-3">📊</span>
                  <br />
                  <span className="fw-bold">Reportes</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Productos Recientes */}
          <div className="col-lg-6">
            <div className="card shadow-lg">
              <div className="card-header bg-secondary text-white">
                <h5 className="mb-0 fw-bold">🛍️ Mis Productos</h5>
              </div>
              <div className="card-body">
                {recentProducts.length > 0 ? (
                  <div className="list-group">
                    {recentProducts.map((product) => (
                      <div key={product.id} className="list-group-item d-flex justify-content-between">
                        <div>
                          <strong>{product.nombre}</strong>
                          <br />
                          <small className="text-muted">Stock: {product.stock}</small>
                        </div>
                        <div className="text-end">
                          <div className="fw-bold text-primary">${product.precio.toLocaleString('es-CL')}</div>
                          <Link to={`/productos/editar/${product.id}`} className="btn btn-info btn-sm mt-1">
                            ✏️ Editar
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted text-center">No tienes productos</p>
                )}
              </div>
            </div>
          </div>

          {/* Pedidos Recientes */}
          <div className="col-lg-6">
            <div className="card shadow-lg">
              <div className="card-header bg-secondary text-white">
                <h5 className="mb-0 fw-bold">📋 Pedidos Pendientes</h5>
              </div>
              <div className="card-body">
                {recentOrders.length > 0 ? (
                  <div className="list-group">
                    {recentOrders.map((order) => (
                      <div key={order.id} className="list-group-item d-flex justify-content-between">
                        <div>
                          <strong>Pedido #{order.id}</strong>
                          <br />
                          <small className="text-muted">{order.created_at}</small>
                        </div>
                        <div className="text-end">
                          <div className="fw-bold">${order.total.toLocaleString('es-CL')}</div>
                          <span className="badge bg-secondary">{order.estado}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted text-center">No tienes pedidos pendientes</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default VendedorDashboard;

