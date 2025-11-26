import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductCard from '../components/ProductCard';
import Loader from '../components/ui/Loader';
import EmptyState from '../components/ui/EmptyState';
import ErrorAlert from '../components/ui/ErrorAlert';
import productService from '../api/productService';
import { toast } from 'react-toastify';

// Sin datos locales: trabajamos exclusivamente con Xano

const Products = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('todas');

  const categorias = ['todas', 'vestimenta', 'accesorios', 'herramientas'];

  // 🚨 XANO: Cargar productos desde la API
  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      // Cargar productos desde Xano
      console.log('🔄 Cargando productos desde Xano...');
      const data = await productService.getAllProducts();
      console.log('✅ Productos cargados desde Xano:', data);
      const lista = Array.isArray(data) ? data : [];
      setProducts(lista);
      setFilteredProducts(lista);
      console.log('✅ Usando productos reales de Xano');
    } catch (error) {
      console.error('❌ Error al cargar productos de Xano:', error);
      toast.error('Error al cargar productos desde Xano');
      setError(error);
      setProducts([]);
      setFilteredProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Filtrar productos
  useEffect(() => {
    let filtered = products;

    // Filtrar por categoría
    if (selectedCategory !== 'todas') {
      filtered = filtered.filter((p) => p.categoria === selectedCategory);
    }

    // Filtrar por búsqueda
    if (searchTerm) {
      filtered = filtered.filter((p) =>
        p.nombre.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredProducts(filtered);
  }, [selectedCategory, searchTerm, products]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-light py-5">
        <div className="container" style={{ maxWidth: '1400px', padding: '0 2rem' }}>
          <h1 className="display-4 fw-bold text-center mb-5" style={{ color: '#0d47a1' }}>
            🛍️ Catálogo de Productos
          </h1>

          {/* Búsqueda y Filtros */}
          <div className="card shadow-lg mb-4 border-primary border-2 mx-auto" style={{ maxWidth: '1200px' }}>
            <div className="card-body p-4">
              {/* Búsqueda */}
              <div className="mb-4">
                <div className="input-group input-group-lg">
                  <span className="input-group-text bg-primary text-white border-primary">
                    🔍
                  </span>
                  <input
                    type="text"
                    placeholder="Buscar productos... (ej: casco, chaqueta, guantes)"
                    value={searchTerm}
                    onChange={handleSearch}
                    className="form-control border-primary"
                  />
                </div>
              </div>

              {/* Filtros de Categoría */}
              <div className="d-flex flex-wrap gap-2">
                {categorias.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    className={`btn ${
                      selectedCategory === cat
                        ? 'btn-primary'
                        : 'btn-outline-primary'
                    } fw-semibold`}
                  >
                    {cat === 'todas' && '🔥 '}
                    {cat === 'vestimenta' && '👕 '}
                    {cat === 'accesorios' && '🔧 '}
                    {cat === 'herramientas' && '🛠️ '}
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lista de Productos */}
          {loading ? (
            <Loader size="lg" />
          ) : error ? (
            <ErrorAlert title="Error al cargar" message="No se pudieron cargar los productos." details={error?.message || error?.response?.data} onRetry={loadProducts} />
          ) : filteredProducts.length > 0 ? (
            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4 justify-content-center mx-auto" style={{ maxWidth: '1200px' }}>
              {filteredProducts.map((product) => (
                <div key={product.id} className="col">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No se encontraron productos" message="Intenta buscar con otros términos" />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Products;

