import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { toast } from 'react-toastify';
import productService from '../api/productService';
import userService from '../api/userService';
import Loader from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import ErrorAlert from '../components/ui/ErrorAlert';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('productos');
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Sin datos locales: trabajamos exclusivamente con Xano para productos y usuarios

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'productos') {
        try {
          const data = await productService.getAllProducts();
          const list = Array.isArray(data) ? data : [];
          // Ocultar productos inactivos si el backend usa soft-delete
          setProductos(list.filter((p) => p.activo !== false));
        } catch (err) {
          console.error(err);
          toast.error('Error al cargar productos');
          setProductos([]);
          setError(err);
        }
      } else {
        try {
          const users = await userService.getAllUsers();
          setUsuarios(Array.isArray(users) ? users : []);
        } catch (err) {
          console.error(err);
          toast.error('Error al cargar usuarios');
          setUsuarios([]);
          setError(err);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      try {
        const intId = Number.parseInt(String(id).trim(), 10);
        await productService.deleteProduct(intId);
        setProductos(productos.filter((p) => p.id !== intId));
        toast.success('Producto eliminado');
        // Refrescar desde backend para asegurar que no reaparezca
        await loadData();
      } catch (error) {
        toast.error('Error al eliminar producto');
      }
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
      try {
        await userService.deleteUser(id);
        setUsuarios(usuarios.filter((u) => u.id !== id));
        toast.success('Usuario eliminado');
      } catch (error) {
        toast.error('Error al eliminar usuario');
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold text-primary-600 mb-8">
            Panel de Administración
          </h1>

          {/* Tabs */}
          <div className="bg-white rounded-2xl shadow-lg mb-8">
            <div className="flex border-b">
              <button
                onClick={() => setActiveTab('productos')}
                className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                  activeTab === 'productos'
                    ? 'text-primary-600 border-b-4 border-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                🛍️ Gestión de Productos
              </button>
              <button
                onClick={() => setActiveTab('usuarios')}
                className={`flex-1 py-4 px-6 font-semibold transition-colors ${
                  activeTab === 'usuarios'
                    ? 'text-primary-600 border-b-4 border-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                👥 Gestión de Usuarios
              </button>
            </div>

            <div className="p-6">
              {loading ? (
                <Loader size="md" />
              ) : error ? (
                <ErrorAlert title="Error al cargar" message="No se pudieron cargar los datos." details={error?.message || error?.response?.data} onRetry={loadData} />
              ) : activeTab === 'productos' ? (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                      Lista de Productos ({productos.length})
                    </h2>
                  </div>
                  {productos.length === 0 ? (
                    <EmptyState title="Sin productos" message="Aún no hay productos disponibles." icon="📦" />
                  ) : (
                    <div className="space-y-4">
                      {productos.map((producto) => (
                        <div
                          key={producto.id}
                          className="flex items-center justify-between p-6 bg-gray-50 rounded-xl hover:shadow-md transition-shadow"
                        >
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-800">
                              {producto.nombre}
                            </h3>
                            <div className="flex space-x-4 mt-2 text-sm text-gray-600">
                              <span>Precio: ${producto.precio.toLocaleString('es-CL')}</span>
                              <span>Stock: {producto.stock}</span>
                              <span className="capitalize">Categoría: {producto.categoria}</span>
                            </div>
                          </div>

                          <div className="d-flex gap-2">
                            <button
                              onClick={() => window.location.href = `/productos/editar/${producto.id}`}
                              className="btn btn-warning px-4 fw-semibold"
                            >
                              ✏️ Editar
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(producto.id)}
                              className="btn btn-danger px-4 fw-semibold"
                            >
                              🗑️ Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                      Lista de Usuarios ({usuarios.length})
                    </h2>
                  </div>
                  {usuarios.length === 0 ? (
                    <EmptyState title="Sin usuarios" message="Aún no hay usuarios registrados." icon="👥" />
                  ) : (
                    <div className="space-y-4">
                      {usuarios.map((usuario) => (
                        <div
                          key={usuario.id}
                          className="flex items-center justify-between p-6 bg-gray-50 rounded-xl hover:shadow-md transition-shadow"
                        >
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-gray-800">
                              {usuario.nombre} {usuario.apellido}
                            </h3>
                            <div className="flex space-x-4 mt-2 text-sm text-gray-600">
                              <span>Email: {usuario.email}</span>
                              <span className="capitalize">
                                Rol:{' '}
                                <span
                                  className={`font-semibold ${
                                    usuario.rol === 'administrador'
                                      ? 'text-red-600'
                                      : usuario.rol === 'vendedor'
                                      ? 'text-blue-600'
                                      : 'text-green-600'
                                  }`}
                                >
                                  {usuario.rol}
                                </span>
                              </span>
                            </div>
                          </div>

                          <div>
                            {usuario.id !== 1 && (
                              <button
                                onClick={() => handleDeleteUser(usuario.id)}
                                className="btn btn-danger px-4 fw-semibold"
                              >
                                🗑️ Eliminar
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Estadísticas */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-primary-500 to-primary-700 text-white rounded-2xl p-6 shadow-lg">
              <div className="text-5xl mb-2">📦</div>
              <p className="text-lg opacity-90">Total Productos</p>
              <p className="text-4xl font-bold">{productos.length}</p>
            </div>

            <div className="bg-gradient-to-br from-secondary-500 to-secondary-700 text-white rounded-2xl p-6 shadow-lg">
              <div className="text-5xl mb-2">👥</div>
              <p className="text-lg opacity-90">Total Usuarios</p>
              <p className="text-4xl font-bold">{usuarios.length}</p>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white rounded-2xl p-6 shadow-lg">
              <div className="text-5xl mb-2">💰</div>
              <p className="text-lg opacity-90">Valor Inventario</p>
              <p className="text-4xl font-bold">
                ${productos.reduce((sum, p) => sum + p.precio * p.stock, 0).toLocaleString('es-CL')}
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminPanel;

