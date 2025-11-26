import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import Header from '../components/Header';

const Register = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    direccion: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateEmail = (email) => {
    const dominiosPermitidos = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];
    return dominiosPermitidos.some((dominio) => email.endsWith(dominio));
  };

  const validatePassword = (password) => {
    return password.length >= 4 && password.length <= 10;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validaciones
    if (!formData.nombre || !formData.apellido || !formData.email || !formData.password) {
      toast.error('Por favor completa todos los campos obligatorios');
      return;
    }

    if (!validateEmail(formData.email)) {
      toast.error('El email debe ser de @duoc.cl, @profesor.duoc.cl o @gmail.com');
      return;
    }

    if (!validatePassword(formData.password)) {
      toast.error('La contraseña debe tener entre 4 y 10 caracteres');
      return;
    }

    setLoading(true);
    try {
      // 🚨 XANO: Aquí se enviará el registro a tu API
      await register(formData);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error en registro:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 bg-gradient-to-br from-primary-50 via-purple-50 to-secondary-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <h1 className="text-4xl font-bold" style={{ color: '#0d47a1' }}>BikerXtrem</h1>
            <p className="text-gray-600 mt-2">Crear Nueva Cuenta</p>
          </Link>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nombre y Apellido */}
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Nombre *
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  placeholder="Juan"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Apellido *
                </label>
                <input
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                  placeholder="Pérez"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                placeholder="tu@email.com"
                disabled={loading}
              />
              <p className="text-xs text-gray-500 mt-1">
                Dominios permitidos: @duoc.cl, @profesor.duoc.cl, @gmail.com
              </p>
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Contraseña *
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                placeholder="••••••••"
                disabled={loading}
              />
              <p className="text-xs text-gray-500 mt-1">
                Entre 4 y 10 caracteres
              </p>
            </div>

            {/* Dirección */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Dirección
              </label>
              <input
                type="text"
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                placeholder="Av. Principal 123"
                disabled={loading}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-100 py-3 fw-bold"
              style={{ fontSize: '1.1rem' }}
            >
              {loading ? '⏳ Registrando...' : '✨ Crear Cuenta'}
            </button>
          </form>

          {/* Divider - Login */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 mb-4">
              ¿Ya tienes cuenta?
            </p>
            <Link
              to="/login"
              className="btn btn-outline-primary w-100 py-3 fw-bold"
              style={{ fontSize: '1.1rem' }}
            >
              👤 Iniciar Sesión
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Register;

