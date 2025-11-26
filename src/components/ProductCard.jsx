import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart, isInCart } = useCart();

  // Obtener la primera imagen del producto (compatible con Xano)
  const getProductImage = () => {
    if (product.images && product.images.length > 0) {
      // Si viene de Xano con array de imágenes
      return product.images[0].path;
    } else if (product.imagen) {
      // Si viene del formato antiguo
      return product.imagen;
    }
    // Imagen por defecto
    return 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80';
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
  };

  return (
    <div className="card h-100 border-2 border-primary shadow hover-shadow">
      <Link to={`/productos/${product.id}`} className="text-decoration-none">
        <div className="position-relative overflow-hidden">
          <img
            src={getProductImage()}
            alt={product.nombre || product.name}
            className="card-img-top"
            style={{ height: '240px', objectFit: 'contain', objectPosition: 'center', backgroundColor: '#f5f7fa' }}
            loading="lazy"
          />
          {product.destacado && (
            <span className="position-absolute top-0 end-0 m-2 badge bg-warning text-dark fw-bold">
              ⭐ Destacado
            </span>
          )}
        </div>
      </Link>

      <div className="card-body p-3">
        <Link to={`/productos/${product.id}`} className="text-decoration-none">
          <h5 className="card-title text-dark fw-bold mb-2 text-truncate">
            {product.nombre || product.name}
          </h5>
        </Link>

        <p className="card-text text-muted small mb-3" style={{ minHeight: '40px', lineHeight: '1.4' }}>
          {(product.descripcion || product.description)?.substring(0, 80)}...
        </p>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="fs-4 fw-bold" style={{ color: '#0d47a1' }}>
            ${(product.precio ?? product.price)?.toLocaleString('es-CL')}
          </span>
          {product.stock !== undefined && (
            <span className={`badge ${
              product.stock > 10 
                ? 'bg-info' 
                : product.stock > 0 
                ? 'bg-warning text-dark' 
                : 'bg-danger'
            }`}>
              {product.stock > 0 ? `📦 ${product.stock}` : '❌'}
            </span>
          )}
        </div>

        <div className="d-grid">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`btn fw-bold ${
              product.stock === 0
                ? 'btn-secondary disabled'
                : isInCart(product.id)
                ? 'btn-info'
                : 'btn-primary'
            }`}
          >
            {product.stock === 0 ? '❌ Sin stock' : isInCart(product.id) ? '✅ En carrito' : '🛒 Añadir'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

