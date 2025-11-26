import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import productService from '../api/productService';
import { toast } from 'react-toastify';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    descripcion: '',
    categoria: 'vestimenta',
    stock: '',
    destacado: false,
  });
  const [images, setImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    setLoading(true);
    try {
      // 🚨 XANO: Descomentar cuando conectes
      // const product = await productService.getProductById(id);
      // setFormData({
      //   nombre: product.nombre,
      //   precio: product.precio,
      //   descripcion: product.descripcion,
      //   categoria: product.categoria,
      //   stock: product.stock,
      //   destacado: product.destacado,
      // });
      // setImages(product.images || []);

      // Mock data (remover cuando uses Xano)
      setFormData({
        nombre: 'Casco Integral AGV K3',
        precio: 120000,
        descripcion: 'Casco integral de alta calidad',
        categoria: 'vestimenta',
        stock: 15,
        destacado: true,
      });
    } catch (error) {
      toast.error('Error al cargar el producto');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setNewImages(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setNewImagePreviews(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nombre || !formData.precio || !formData.descripcion) {
      toast.error('Por favor completa todos los campos obligatorios');
      return;
    }

    setSaving(true);
    try {
      // 🚨 XANO: Paso 1 - Actualizar datos del producto
      const productData = {
        nombre: formData.nombre,
        precio: parseFloat(formData.precio),
        descripcion: formData.descripcion,
        categoria: formData.categoria,
        stock: parseInt(formData.stock) || 0,
        destacado: formData.destacado,
      };

      // 🚨 XANO: Descomentar cuando conectes
      // await productService.updateProduct(id, productData);

      // 🚨 XANO: Paso 2 - Si hay nuevas imágenes, subirlas y actualizar
      // if (newImages.length > 0) {
      //   const uploadedImages = await productService.uploadImages(newImages);
      //   const allImages = [...images, ...uploadedImages];
      //   await productService.updateProductImages(id, allImages);
      // }

      toast.success('Producto actualizado exitosamente');
      navigate(`/productos/${id}`);
    } catch (error) {
      toast.error('Error al actualizar el producto');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-4xl font-bold text-primary-600 mb-8">
            Editar Producto
          </h1>

          <div className="bg-white rounded-3xl shadow-xl p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none"
                  disabled={saving}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Precio (CLP) *
                  </label>
                  <input
                    type="number"
                    name="precio"
                    value={formData.precio}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none"
                    min="0"
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Stock
                  </label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none"
                    min="0"
                    disabled={saving}
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Categoría *
                </label>
                <select
                  name="categoria"
                  value={formData.categoria}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none"
                  disabled={saving}
                >
                  <option value="vestimenta">Vestimenta</option>
                  <option value="accesorios">Accesorios</option>
                  <option value="herramientas">Herramientas</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Descripción *
                </label>
                <textarea
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Agregar Nuevas Imágenes
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none"
                  disabled={saving}
                />
              </div>

              {newImagePreviews.length > 0 && (
                <div className="grid grid-cols-4 gap-4">
                  {newImagePreviews.map((preview, index) => (
                    <img
                      key={index}
                      src={preview}
                      alt={`Nueva Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-xl border-2 border-green-500"
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="destacado"
                  checked={formData.destacado}
                  onChange={handleChange}
                  className="w-5 h-5 text-primary-600 rounded"
                  disabled={saving}
                />
                <label className="ml-3 text-gray-700 font-semibold">
                  Marcar como producto destacado
                </label>
              </div>

              <div className="d-flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary flex-fill py-3 fw-bold"
                  style={{ fontSize: '1.1rem' }}
                >
                  {saving ? '⏳ Guardando cambios...' : '💾 Guardar Cambios'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/productos/${id}`)}
                  className="btn btn-secondary px-5 py-3 fw-semibold"
                  disabled={saving}
                >
                  ❌ Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default EditProduct;

