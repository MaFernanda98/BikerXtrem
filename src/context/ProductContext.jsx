import React, { createContext, useContext, useState, useEffect } from 'react';
import productService from '../api/productService';

const ProductContext = createContext();

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts debe ser usado dentro de ProductProvider');
  }
  return context;
};

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cargar productos de XANO al inicializar
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await productService.getAllProducts();
        setProducts(data);
        setError(null);
      } catch (error) {
        console.error('Error al cargar productos de XANO:', error);
        setError('Error al cargar productos. Por favor, intenta de nuevo más tarde.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const addProduct = async (productData) => {
    try {
      const newProduct = await productService.createProduct(productData);
      setProducts(prev => [...prev, newProduct]);
      return newProduct;
    } catch (error) {
      console.error('Error al crear producto:', error);
      throw error;
    }
  };

  const updateProduct = async (id, updatedProductData) => {
    try {
      const updatedProduct = await productService.updateProduct(id, updatedProductData);
      setProducts(prev => 
        prev.map(product => 
          product.id === id ? { ...product, ...updatedProduct } : product
        )
      );
      return updatedProduct;
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      throw error;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await productService.deleteProduct(id);
      setProducts(prev => prev.filter(product => product.id !== id));
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      throw error;
    }
  };

  const getProductById = async (id) => {
    try {
      return await productService.getProductById(id);
    } catch (error) {
      console.error('Error al obtener producto por ID:', error);
      throw error;
    }
  };

  const value = {
    products,
    loading,
    error,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

export default ProductContext;
