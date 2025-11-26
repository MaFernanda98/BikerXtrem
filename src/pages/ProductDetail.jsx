import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import productService from '../api/productService';
import { toast } from 'react-toastify';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { hasPermission } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      // ✅ XANO: Cargar producto real
      const data = await productService.getProductById(id);
      setProduct(data);
    } catch (error) {
      toast.error('Error al cargar el producto');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, cantidad);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('¿Estás seguro de eliminar este producto?')) {
      try {
        // 🚨 XANO: Descomentar cuando conectes
        // await productService.deleteProduct(id);
        toast.success('Producto eliminado exitosamente');
        navigate('/productos');
      } catch (error) {
        toast.error('Error al eliminar producto');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-500"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Producto no encontrado</h2>
            <Link to="/productos" className="text-primary-600 hover:underline">
              Volver a productos
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const images = product.images || (product.imagen ? [{ path: product.imagen }] : []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-6 text-sm text-gray-600">
            <Link to="/" className="hover:text-primary-600">Home</Link>
            {' / '}
            <Link to="/productos" className="hover:text-primary-600">Productos</Link>
            {' / '}
            <span className="text-gray-800">{product.nombre}</span>
          </div>

          <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
            <div className="grid md:grid-cols-2 gap-8 p-8">
              {/* Imágenes */}
              <div>
                <div className="mb-4">
                  <img
                    src={images[selectedImage]?.path || images[0]?.path}
                    alt={product.nombre}
                    className="w-full h-96 object-contain object-center rounded-2xl bg-gray-100"
                  />
                </div>
                
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2">
                    {images.map((img, index) => (
                      <img
                        key={index}
                        src={img.path}
                        alt={`${product.nombre} ${index + 1}`}
                        onClick={() => setSelectedImage(index)}
                        className={`w-full h-20 object-contain object-center bg-gray-100 rounded-lg cursor-pointer border-2 ${
                          selectedImage === index ? 'border-primary-500' : 'border-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Información */}
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-4">
                  {product.nombre}
                </h1>

                <p className="text-5xl font-bold text-secondary-600 mb-6">
                  ${product.precio?.toLocaleString('es-CL')}
                </p>

                <div className="mb-6">
                  <p className="text-gray-600 leading-relaxed text-lg">
                    {product.descripcion}
                  </p>
                </div>

                <div className="mb-6 space-y-2">
                  <p className="text-gray-700">
                    <span className="font-semibold">Categoría:</span>{' '}
                    <span className="capitalize">{product.categoria}</span>
                  </p>
                  <p className="text-gray-700">
                    <span className="font-semibold">Stock:</span>{' '}
                    <span className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>
                      {product.stock > 0 ? `${product.stock} unidades` : 'Agotado'}
                    </span>
                  </p>
                </div>

                {/* Cantidad */}
                {product.stock > 0 && (
                  <div className="mb-6">
                    <label className="block text-gray-700 font-semibold mb-2">
                      Cantidad
                    </label>
                    <div className="d-flex align-items-center gap-3">
                      <button
                        onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                        className="btn btn-outline-primary fw-bold"
                        style={{ width: '45px', height: '45px' }}
                      >
                        -
                      </button>
                      <span className="fs-3 fw-bold mx-2">{cantidad}</span>
                      <button
                        onClick={() => setCantidad(Math.min(product.stock, cantidad + 1))}
                        className="btn btn-outline-primary fw-bold"
                        style={{ width: '45px', height: '45px' }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                )}

                {/* Botones */}
                <div className="d-grid gap-2">
                  <button
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className="btn btn-primary btn-lg py-3 fw-bold"
                  >
                    {product.stock === 0 ? '❌ Sin stock' : '🛒 Añadir al carrito'}
                  </button>

                  {hasPermission('vendedor') && (
                    <div className="d-flex gap-2 mt-2">
                      <Link
                        to={`/productos/editar/${product.id}`}
                        className="btn btn-warning flex-fill py-2 fw-semibold"
                      >
                        ✏️ Editar
                      </Link>
                      <button
                        onClick={handleDelete}
                        className="btn btn-danger flex-fill py-2 fw-semibold"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;

