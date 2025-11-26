import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import productService from '../api/productService';
import { toast } from 'react-toastify';

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    descripcion: '',
    categoria: 'vestimenta',
    stock: '',
    destacado: false,
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);

    // Generar previews
    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones
    if (!formData.nombre || !formData.precio || !formData.descripcion) {
      toast.error('Por favor completa todos los campos obligatorios');
      return;
    }

    if (formData.precio <= 0) {
      toast.error('El precio debe ser mayor a 0');
      return;
    }

    setLoading(true);
    try {
      // Paso 1 - Crear el producto sin imágenes
      const productData = {
        nombre: formData.nombre,
        precio: parseFloat(formData.precio),
        descripcion: formData.descripcion,
        categoria: formData.categoria,
        stock: parseInt(formData.stock) || 0,
        destacado: formData.destacado,
      };

      console.log('🔄 Creando producto:', productData);
      const newProduct = await productService.createProduct(productData);
      console.log('✅ Producto creado:', newProduct);

      // Paso 2 - Si hay imágenes, subirlas (solo si el endpoint existe)
      if (images.length > 0) {
        try {
          console.log('🔄 Subiendo imágenes...');
          const uploadedImages = await productService.uploadImages(images);
          console.log('✅ Imágenes subidas:', uploadedImages);
          
          // Paso 3 - Actualizar el producto con las imágenes
          await productService.updateProductImages(newProduct.id, uploadedImages);
          console.log('✅ Producto actualizado con imágenes');
        } catch (imageError) {
          console.warn('⚠️ Error al subir imágenes, pero el producto se creó:', imageError);
          // No lanzamos error, el producto ya se creó
        }
      }

      toast.success('Producto creado exitosamente');
      
      navigate('/productos');
    } catch (error) {
      console.error('❌ Error al crear producto:', error);
      toast.error('Error al crear el producto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-gray-50 py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-4xl font-bold text-primary-600 mb-8">
            Agregar Nuevo Producto
          </h1>

          <div className="bg-white rounded-3xl shadow-xl p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Nombre */}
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
                  placeholder="Ej: Casco Integral AGV K3"
                  disabled={loading}
                />
              </div>

              {/* Precio y Stock */}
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
                    placeholder="120000"
                    min="0"
                    disabled={loading}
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
                    placeholder="15"
                    min="0"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Categoría */}
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Categoría *
                </label>
                <select
                  name="categoria"
                  value={formData.categoria}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none"
                  disabled={loading}
                >
                  <option value="vestimenta">Vestimenta</option>
                  <option value="accesorios">Accesorios</option>
                  <option value="herramientas">Herramientas</option>
                </select>
              </div>

              {/* Descripción */}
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
                  placeholder="Descripción detallada del producto..."
                  disabled={loading}
                />
              </div>

              {/* Imágenes */}
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Imágenes del Producto
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none"
                  disabled={loading}
                />
                <p className="text-sm text-gray-500 mt-2">
                  🚨 XANO: Puedes seleccionar múltiples imágenes
                </p>
              </div>

              {/* Previews de imágenes */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <img
                      key={index}
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-32 object-cover rounded-xl"
                    />
                  ))}
                </div>
              )}

              {/* Destacado */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="destacado"
                  checked={formData.destacado}
                  onChange={handleChange}
                  className="w-5 h-5 text-primary-600 rounded"
                  disabled={loading}
                />
                <label className="ml-3 text-gray-700 font-semibold">
                  Marcar como producto destacado
                </label>
              </div>

              {/* Botones */}
              <div className="d-flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary flex-fill py-3 fw-bold"
                  style={{ fontSize: '1.1rem' }}
                >
                  {loading ? '⏳ Creando producto...' : '✨ Crear Producto'}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/productos')}
                  className="btn btn-secondary px-5 py-3 fw-semibold"
                  disabled={loading}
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

export default AddProduct;

