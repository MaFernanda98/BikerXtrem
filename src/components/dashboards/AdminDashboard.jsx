import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import productService from '../../api/productService';
import orderService from '../../api/orderService';
import userService from '../../api/userService';
import statsService from '../../api/statsService';
import { useUsers } from '../../context/UserContext';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { applyOverrides, updateUserRole, markUserAsDeleted, updateUserStatus } = useUsers();
  const [stats, setStats] = useState({
    totalUsuarios: 0,
    totalProductos: 0,
    totalPedidos: 0,
    ventasTotales: 0,
  });
  const [activeTab, setActiveTab] = useState('resumen');
  const [usuarios, setUsuarios] = useState([]);
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, [activeTab]);

  // Formatear fechas provenientes de Xano (epoch ms/segundo o ISO)
  const formatOrderDate = (value) => {
    if (!value) return '-';
    const str = String(value);
    const num = Number(str);
    let date;
    // Si es un número grande, asumir epoch en ms; si es más pequeño, epoch en segundos
    if (!Number.isNaN(num)) {
      date = new Date(num > 1e12 ? num : num * 1000);
    } else {
      date = new Date(str);
    }
    return isNaN(date.getTime())
      ? str
      : date.toLocaleString('es-CL', {
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit'
        });
  };

  const loadAdminData = async () => {
    setLoading(true);
    try {
      console.log('🔄 Cargando datos del administrador...');
      
      // Cargar estadísticas generales desde Xano con tolerancia a fallos
      try {
        const generalStats = await statsService.getGeneralStats();
        console.log('📊 Estadísticas cargadas:', generalStats);
        setStats({
          totalUsuarios: generalStats.usuarios?.total ?? 0,
          totalProductos: generalStats.productos?.total ?? 0,
          totalPedidos: generalStats.pedidos?.total ?? 0,
          ventasTotales: generalStats.ventasTotales ?? 0,
        });
      } catch (statsErr) {
        console.warn('⚠️ No se pudieron cargar estadísticas, usando valores por defecto');
        setStats({ totalUsuarios: 0, totalProductos: 0, totalPedidos: 0, ventasTotales: 0 });
      }
      
      // Cargar datos según la pestaña activa con manejo individual de errores
      switch (activeTab) {
        case 'usuarios':
          {
            try {
              const users = await userService.getAllUsers();
              console.log('👥 Usuarios cargados de Xano:', users);
              const usersWithOverrides = applyOverrides(users);
              setUsuarios(usersWithOverrides);
            } catch (err) {
              console.error('Error al cargar usuarios:', err);
              toast.error('Error al cargar usuarios');
              setUsuarios([]);
            }
          }
          break;
          
        case 'productos':
          {
            try {
              const products = await productService.getAllProducts();
              console.log('📦 Productos cargados de Xano:', products);
              let list = Array.isArray(products) ? products : [];
              if (search) {
                const term = search.toLowerCase();
                list = list.filter(p => (p.nombre || '').toLowerCase().includes(term));
              }
              setProductos(list);
            } catch (err) {
              console.error('Error al cargar productos:', err);
              toast.error('Error al cargar productos');
              setProductos([]);
            }
          }
          break;
          
        case 'pedidos':
          {
            try {
              const orders = await orderService.getAllOrders();
              console.log('🛍️ Pedidos cargados:', orders);
              setPedidos(Array.isArray(orders) ? orders : []);
            } catch (err) {
              console.error('Error al cargar pedidos:', err);
              toast.error('Error al cargar pedidos');
              setPedidos([]);
            }
          }
          break;
          
        default:
          {
            try {
              const [usersData, productsData, ordersData] = await Promise.all([
                userService.getAllUsers().catch(() => []),
                productService.getAllProducts().catch(() => []),
                orderService.getAllOrders().catch(() => [])
              ]);
              setUsuarios(Array.isArray(usersData) ? usersData : []);
              setProductos(Array.isArray(productsData) ? productsData : []);
              setPedidos(Array.isArray(ordersData) ? ordersData : []);
            } catch (err) {
              console.error('Error al cargar datos del resumen:', err);
              toast.error('Error al cargar datos del resumen');
              setUsuarios([]);
              setProductos([]);
              setPedidos([]);
            }
          }
          break;
      }
      
    } catch (error) {
      console.error('❌ Error general al cargar datos:', error);
      // Evitar toast global duplicado; los errores ya se muestran por sección
      console.warn('Carga con valores por defecto; errores manejados por sección');
      setStats({
        totalUsuarios: 0,
        totalProductos: 0,
        totalPedidos: 0,
        ventasTotales: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChangeOrderStatus = async (orderId, newStatus) => {
    try {
      await orderService.updateOrder(orderId, { estado: newStatus });
      toast.success(`Pedido #${orderId} actualizado a: ${newStatus}`);
      loadAdminData();
    } catch (error) {
      console.error('Error al actualizar pedido:', error);
      toast.error('Error al actualizar pedido');
    }
  };

  const handleChangeUserRole = async (userId, newRole) => {
    try {
      // Mapear nombre de rol a role_id
      const roleMapping = {
        'administrador': 1,
        'vendedor': 2,
        'cliente': 3
      };
      
      const roleId = roleMapping[newRole];
      if (!roleId) {
        toast.error('Rol no válido');
        return;
      }
      
      const result = await userService.changeUserRole(userId, roleId);
      console.log('Resultado del cambio de rol:', result);
      
      // Éxito real desde Xano
      toast.success('Rol actualizado correctamente');
      loadAdminData();
    } catch (error) {
      console.error('Error al actualizar rol:', error);
      const msg = error?.message || 'Error al actualizar rol';
      toast.error(msg.includes('No se pudo actualizar el rol') ? msg : 'Error al actualizar rol');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (userId === 1) {
      toast.error('No puedes eliminar el administrador principal');
      return;
    }
    
    if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
      try {
        const result = await userService.deleteUser(userId);
        console.log('Resultado de la eliminación:', result);
        
        // Si es una simulación, guardar en contexto para persistencia
        if (result.message && result.message.includes('simulado')) {
          // Marcar como eliminado en el contexto (localStorage)
          markUserAsDeleted(userId);
          console.log('✅ Usuario marcado como eliminado en localStorage');
          
          // Actualizar el estado local inmediatamente
          setUsuarios(prevUsuarios => 
            prevUsuarios.filter(usuario => usuario.id !== userId)
          );
          toast.success('Usuario eliminado (modo simulación - persistente)');
        } else {
          toast.success('Usuario eliminado');
          loadAdminData();
        }
      } catch (error) {
        console.error('Error al eliminar usuario:', error);
        toast.error('Error al eliminar usuario');
      }
    }
  };

  const handleToggleUserActive = async (userId, isActive) => {
    try {
      const result = await userService.toggleUserStatus(userId, isActive);
      console.log('Resultado toggle activo:', result);
      // Persistir en overrides locales para reflejar inmediatamente
      updateUserStatus(userId, isActive);
      setUsuarios(prev => prev.map(u => (u.id === userId ? { ...u, active: isActive } : u)));
      toast.success(isActive ? 'Usuario desbloqueado' : 'Usuario bloqueado');
    } catch (error) {
      console.error('Error al cambiar estado del usuario:', error);
      toast.error('Error al cambiar estado del usuario');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      try {
        await productService.deleteProduct(productId);
        toast.success('Producto eliminado');
        
        loadAdminData();
      } catch (error) {
        console.error('Error al eliminar producto:', error);
        toast.error('Error al eliminar producto');
      }
    }
  };

  return (
    <main className="flex-1 bg-light py-4">
      <div className="container" style={{ maxWidth: '1600px', padding: '0 2rem' }}>
        {/* Header Admin */}
        <div className="card bg-primary text-white mb-4 shadow-lg">
          <div className="card-body p-4">
            <h1 className="display-6 fw-bold mb-2">
              ⚙️ Panel de Administración
            </h1>
            <p className="fs-5 mb-0">
              Control total del sistema - {user?.nombre}
            </p>
          </div>
        </div>

        {/* Estadísticas Principales */}
        <div className="row g-3 mb-4">
          <div className="col-md-3">
            <div className="card bg-primary text-white shadow hover-shadow">
              <div className="card-body text-center p-4">
                <div className="fs-1 mb-2">👥</div>
                <h2 className="fw-bold mb-1">{stats.totalUsuarios}</h2>
                <small>Total Usuarios</small>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card bg-info text-white shadow hover-shadow">
              <div className="card-body text-center p-4">
                <div className="fs-1 mb-2">📦</div>
                <h2 className="fw-bold mb-1">{stats.totalProductos}</h2>
                <small>Total Productos</small>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card bg-secondary text-white shadow hover-shadow">
              <div className="card-body text-center p-4">
                <div className="fs-1 mb-2">🛍️</div>
                <h2 className="fw-bold mb-1">{stats.totalPedidos}</h2>
                <small>Total Pedidos</small>
              </div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card text-white shadow hover-shadow" style={{backgroundColor: '#0277bd'}}>
              <div className="card-body text-center p-4">
                <div className="fs-1 mb-2">💵</div>
                <h2 className="fw-bold mb-1">${(stats.ventasTotales / 1000).toFixed(0)}k</h2>
                <small>Ventas Totales</small>
              </div>
            </div>
          </div>
        </div>

        {/* Navegación por Tabs */}
        <ul className="nav nav-tabs nav-fill mb-4">
          <li className="nav-item">
            <button
              className={`nav-link fw-bold ${activeTab === 'resumen' ? 'active' : ''}`}
              onClick={() => setActiveTab('resumen')}
            >
              📊 Resumen
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link fw-bold ${activeTab === 'usuarios' ? 'active' : ''}`}
              onClick={() => setActiveTab('usuarios')}
            >
              👥 Usuarios
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link fw-bold ${activeTab === 'productos' ? 'active' : ''}`}
              onClick={() => setActiveTab('productos')}
            >
              📦 Productos
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link fw-bold ${activeTab === 'pedidos' ? 'active' : ''}`}
              onClick={() => setActiveTab('pedidos')}
            >
              🛍️ Pedidos
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link fw-bold ${activeTab === 'config' ? 'active' : ''}`}
              onClick={() => setActiveTab('config')}
            >
              ⚙️ Configuración
            </button>
          </li>
        </ul>

        {/* Contenido por Tab */}
        <div className="tab-content">
          {/* TAB: Resumen */}
          {activeTab === 'resumen' && (
            <div className="row g-4">
              <div className="col-lg-8">
                <div className="card shadow-lg">
                  <div className="card-header bg-primary text-white">
                    <h5 className="mb-0 fw-bold">📈 Resumen General</h5>
                  </div>
                  <div className="card-body">
                    <p className="lead">Sistema funcionando correctamente ✅</p>
                    <ul className="list-unstyled">
                      <li>✅ {stats.totalUsuarios} usuarios registrados</li>
                      <li>✅ {stats.totalProductos} productos en catálogo</li>
                      <li>✅ {stats.totalPedidos} pedidos procesados</li>
                      <li>✅ ${stats.ventasTotales.toLocaleString('es-CL')} en ventas</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="card shadow-lg">
                  <div className="card-header bg-info text-white">
                    <h5 className="mb-0 fw-bold">⚡ Acciones</h5>
                  </div>
                  <div className="card-body">
                    <div className="d-grid gap-2">
                      <Link to="/productos/agregar" className="btn btn-primary">
                        ➕ Nuevo Producto
                      </Link>
                      <button className="btn btn-info" disabled>
                        📊 Ver Reportes
                      </button>
                      <button className="btn btn-secondary" disabled>
                        📧 Mensajes
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Usuarios */}
          {activeTab === 'usuarios' && (
            <div className="card shadow-lg">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0 fw-bold">👥 Gestión de Usuarios</h5>
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Cargando...</span>
                    </div>
                    <p className="mt-2">Cargando usuarios...</p>
                  </div>
                ) : usuarios.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-muted">No hay usuarios registrados</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Nombre</th>
                          <th>Email</th>
                          <th>Rol</th>
                          <th>Estado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usuarios.map((usuario) => {
                          // Mapear role_id a nombre de rol
                          const roleMapping = {
                            1: 'administrador',
                            2: 'vendedor',
                            3: 'cliente'
                          };
                          const currentRole = roleMapping[usuario.role_id] || usuario.rol || 'cliente';
                          
                          return (
                            <tr key={usuario.id}>
                              <td>{usuario.id}</td>
                              <td>
                                {usuario.name || usuario.nombre} 
                                {usuario.last_name && ` ${usuario.last_name}`}
                              </td>
                              <td>{usuario.email}</td>
                              <td>
                                <select
                                  className="form-select form-select-sm"
                                  value={currentRole}
                                  onChange={(e) => handleChangeUserRole(usuario.id, e.target.value)}
                                  disabled={usuario.id === 1}
                                >
                                  <option value="cliente">Cliente</option>
                                  <option value="vendedor">Vendedor</option>
                                  <option value="administrador">Administrador</option>
                                </select>
                              </td>
                          <td>
                            <span className={`badge ${usuario.active !== false ? 'bg-success' : 'bg-danger'}`}>
                              {usuario.active !== false ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td>
                            {usuario.id !== 1 && (
                              <div className="btn-group">
                                {usuario.active !== false ? (
                                  <button
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={() => handleToggleUserActive(usuario.id, false)}
                                  >
                                    ⛔ Bloquear
                                  </button>
                                ) : (
                                  <button
                                    className="btn btn-outline-success btn-sm"
                                    onClick={() => handleToggleUserActive(usuario.id, true)}
                                  >
                                    ✅ Desbloquear
                                  </button>
                                )}
                                <button
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleDeleteUser(usuario.id)}
                                >
                                  🗑️ Eliminar
                                </button>
                              </div>
                            )}
                          </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: Productos */}
          {activeTab === 'productos' && (
            <div className="card shadow-lg">
              <div className="card-header bg-info text-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-bold">📦 Gestión de Productos</h5>
                <div className="d-flex align-items-center gap-2">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="form-control form-control-sm bg-white text-dark"
                    placeholder="Buscar por nombre..."
                    style={{ width: '220px' }}
                  />
                  <button
                    className="btn btn-light btn-sm"
                    onClick={async () => {
                      try {
                        const results = search
                          ? await productService.searchProducts(search)
                          : await productService.getAllProducts();
                        const list = Array.isArray(results) ? results : [];
                        setProductos(list);
                      } catch (error) {
                        toast.error('Error al buscar productos');
                      }
                    }}
                  >
                    🔎 Buscar
                  </button>
                </div>
                <Link to="/productos/agregar" className="btn btn-light btn-sm">
                  ➕ Agregar Producto
                </Link>
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Cargando...</span>
                    </div>
                    <p className="mt-2">Cargando productos...</p>
                  </div>
                ) : productos.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-muted">No hay productos registrados</p>
                    <Link to="/productos/agregar" className="btn btn-primary">
                      ➕ Agregar Primer Producto
                    </Link>
                  </div>
                ) : (
                  <div className="row g-3">
                    {productos.map((producto) => (
                      <div key={producto.id} className="col-md-6 col-lg-4">
                        <div className="card border-primary h-100">
                          {(producto.imagen || producto.image_url) && (
                            <img 
                              src={producto.imagen || producto.image_url} 
                              className="card-img-top p-2" 
                              alt={producto.nombre}
                              style={{ height: '160px', objectFit: 'contain', objectPosition: 'center', backgroundColor: '#f5f7fa' }}
                            />
                          )}
                          <div className="card-body d-flex flex-column">
                            <h5 className="card-title">{producto.nombre}</h5>
                            <p className="card-text flex-grow-1">
                              <strong>Precio:</strong> ${producto.precio?.toLocaleString('es-CL') || 'No definido'}<br />
                              <strong>Stock:</strong> {producto.stock || 0}<br />
                              <strong>Categoría:</strong> {producto.categoria || producto.category_id || 'Sin categoría'}<br />
                              <strong>Estado:</strong> 
                              <span className={`badge ${producto.activo !== false ? 'bg-success' : 'bg-danger'} ms-1`}>
                                {producto.activo !== false ? 'Activo' : 'Inactivo'}
                              </span>
                              {producto.destacado && (
                                <span className="badge bg-warning ms-1">⭐ Destacado</span>
                              )}
                            </p>
                            <div className="d-grid gap-2 mt-auto">
                              <Link to={`/productos/editar/${producto.id}`} className="btn btn-warning btn-sm w-100">
                                ✏️ Editar
                              </Link>
                              <button 
                                className="btn btn-danger btn-sm w-100"
                                onClick={() => handleDeleteProduct(producto.id)}
                              >
                                🗑️ Eliminar
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: Pedidos */}
          {activeTab === 'pedidos' && (
            <div className="card shadow-lg">
              <div className="card-header bg-secondary text-white">
                <h5 className="mb-0 fw-bold">🛍️ Gestión de Pedidos</h5>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-striped">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Cliente</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Fecha</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pedidos.map((pedido) => (
                        <tr key={pedido.id}>
                          <td>#{pedido.id}</td>
                          <td>{pedido.user}</td>
                          <td className="fw-bold">${pedido.total.toLocaleString('es-CL')}</td>
                          <td>
                            <select
                              className="form-select form-select-sm bg-primary text-white border-primary"
                              value={pedido.estado}
                              onChange={(e) => handleChangeOrderStatus(pedido.id, e.target.value)}
                            >
                              <option value="pendiente">⏳ Pendiente</option>
                              <option value="aprobado">✅ Aceptado</option>
                              <option value="rechazado">❌ Rechazado</option>
                            </select>
                          </td>
                          <td><small>{formatOrderDate(pedido.created_at)}</small></td>
                          <td>
                            <button className="btn btn-sm btn-primary">
                              👁️ Ver
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Configuración */}
          {activeTab === 'config' && (
            <div className="row g-4">
              <div className="col-md-6">
                <div className="card shadow-lg">
                  <div className="card-header bg-info text-white">
                    <h5 className="mb-0 fw-bold">🎨 Configuración Visual</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Logo de la Tienda</label>
                      <input type="file" className="form-control" accept="image/*" disabled />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Color Principal</label>
                      <input type="color" className="form-control" value="#0d47a1" disabled />
                    </div>
                    <button className="btn btn-primary w-100" disabled>
                      💾 Guardar Cambios
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-md-6">
                <div className="card shadow-lg">
                  <div className="card-header bg-secondary text-white">
                    <h5 className="mb-0 fw-bold">📋 Configuración General</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Nombre de la Tienda</label>
                      <input type="text" className="form-control" value="BikerXtrem" disabled />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Email de Contacto</label>
                      <input type="email" className="form-control" value="info@bikerxtrem.cl" disabled />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Teléfono</label>
                      <input type="tel" className="form-control" value="+56 9 1234 5678" disabled />
                    </div>
                    <button className="btn btn-secondary w-100" disabled>
                      💾 Guardar Cambios
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="alert alert-info">
                  <h5 className="alert-heading">ℹ️ Funcionalidades Futuras</h5>
                  <p className="mb-0">
                    Las siguientes funciones estarán disponibles próximamente:
                    Métodos de pago, Configuración de envíos, Políticas de devolución, 
                    Reportes avanzados, Análisis de ventas.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default AdminDashboard;

