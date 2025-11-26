import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import Header from '../components/Header';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones básicas
    if (!email || !password) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    setLoading(true);
    try {
      // Hacer login y obtener los datos del usuario
      const { user } = await login(email, password);
      
      console.log('✅ Login exitoso, usuario:', user);
      console.log('✅ Rol del usuario:', user?.rol);
      
      // Redirigir según el rol del usuario
      if (user && user.rol) {
        switch (user.rol.toLowerCase()) {
          case 'administrador':
            console.log('🔄 Redirigiendo a /dashboard (Admin)');
            navigate('/dashboard', { replace: true });
            break;
          case 'vendedor':
            console.log('🔄 Redirigiendo a /dashboard (Vendedor)');
            navigate('/dashboard', { replace: true });
            break;
          case 'cliente':
            console.log('🔄 Redirigiendo a /dashboard (Cliente)');
            navigate('/dashboard', { replace: true });
            break;
          default:
            console.log('⚠️ Rol desconocido, redirigiendo a /dashboard por defecto');
            navigate('/dashboard', { replace: true });
        }
      } else {
        console.error('❌ No se pudo obtener el rol del usuario');
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('❌ Error en login:', error);
      const status = error?.response?.status;
      const rawMsg = (typeof error?.response?.data === 'string' && error.response.data) || error?.response?.data?.message || error?.message || '';
      const msgLower = String(rawMsg).toLowerCase();

      // Detectar usuario no registrado en múltiples variantes
      const isUnregistered = (
        status === 404 ||
        msgLower.includes('usuario no registrado') ||
        msgLower.includes('usuario no encontrado') ||
        msgLower.includes('user not found') ||
        msgLower.includes('user does not exist') ||
        msgLower.includes('not registered') ||
        msgLower.includes('no registrado') ||
        msgLower.includes('correo no encontrado') ||
        msgLower.includes('email not found') ||
        msgLower.includes('no existe usuario') ||
        // casos genéricos
        (msgLower.includes('no existe') && msgLower.includes('usuario'))
      );

      const isInvalidCredentials = (
        status === 401 ||
        msgLower.includes('invalid credentials') ||
        msgLower.includes('credenciales inválidas') ||
        msgLower.includes('contraseña incorrecta') ||
        msgLower.includes('password incorrect')
      );

      if (isUnregistered) {
        toast.error('Usuario no registrado');
      } else if (isInvalidCredentials) {
        toast.error('Email o contraseña incorrecto');
      } else {
        toast.error('Error al iniciar sesión');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 bg-gradient-to-br from-primary-50 via-purple-50 to-secondary-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <h1 className="text-4xl font-bold" style={{ color: '#0d47a1' }}>BikerXtrem</h1>
            <p className="text-gray-600 mt-2">Iniciar Sesión</p>
          </Link>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                placeholder="tu@email.com"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary-500 focus:outline-none transition-colors"
                placeholder="••••••••"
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
              {loading ? '⏳ Iniciando sesión...' : '🔓 Iniciar Sesión'}
            </button>
          </form>

          {/* Divider - Registro */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 mb-4">
              ¿No tienes cuenta?
            </p>
            <Link
              to="/register"
              className="btn btn-info w-100 py-3 fw-bold text-white"
              style={{ fontSize: '1.1rem' }}
            >
              📝 Crear Cuenta Nueva
            </Link>
          </div>

          {/* Cuenta de prueba */}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl">
            <p className="text-sm text-gray-600 font-semibold mb-2">
              🔑 Cuenta de prueba (antes de conectar Xano):
            </p>
            <p className="text-xs text-gray-500">
              Admin: admin@bikerxtrem.cl / admin123<br />
              Cliente: cliente@bikerxtrem.cl / cliente123<br />
              <span className="block mt-2">Nota: también funcionan correos con dominio <code>bikerxtreme.cl</code>.</span>
              <span className="block">Jerarquía de permisos: administrador ≥ cliente.</span>
            </p>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Login;

