import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import userService from '../api/userService';
import { toast } from 'react-toastify';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: user?.nombre || '',
    apellido: user?.apellido || '',
    email: user?.email || '',
    direccion: user?.direccion || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateEmail = (email) => {
    // Mantener las mismas reglas del registro
    const dominiosPermitidos = ['@duoc.cl', '@profesor.duoc.cl', '@gmail.com'];
    return dominiosPermitidos.some((d) => email.endsWith(d));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nombre || !formData.apellido) {
      toast.error('Por favor completa nombre y apellido');
      return;
    }

    setLoading(true);
    try {
      // Solo enviar campos editables (email no editable)
      const payload = {
        nombre: formData.nombre,
        apellido: formData.apellido,
        direccion: formData.direccion,
      };
      const updated = await userService.updateUser(user.id, payload);

      // Normalizar respuesta del backend a la forma usada por la UI
      const normalizeUser = (u) => {
        if (!u) return null;
        const nombre = u.nombre || u.name || u.first_name || '';
        const apellido = u.apellido || u.last_name || '';
        const direccion = u.direccion || u.address || '';
        const email = u.email || u.mail || u.correo || '';
        const id = u.id ?? user.id;
        const roleFromId = Number(u.role_id) === 1
          ? 'administrador'
          : Number(u.role_id) === 2
          ? 'cliente'
          : null;
        const roleStr = (u.role || u.rol || '').toLowerCase();
        const roleFromString = ['administrador','admin','administrator'].includes(roleStr)
          ? 'administrador'
          : ['cliente','client','user','usuario'].includes(roleStr)
          ? 'cliente'
          : null;
        const rol = roleFromId || roleFromString || user.rol || 'cliente';
        return { ...user, ...u, id, nombre, apellido, direccion, email, rol };
      };

      const newUser = normalizeUser(updated) || { ...user, ...payload };
      setUser(newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
      toast.success('Perfil actualizado correctamente');
    } catch (error) {
      console.error('❌ Error al actualizar perfil:', error);
      const status = error?.response?.status;
      const serverMsg =
        (typeof error?.response?.data === 'string' && error.response.data) ||
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'Error desconocido';
      const msg = status
        ? `No se pudo actualizar el perfil (HTTP ${status}): ${serverMsg}`
        : `No se pudo actualizar el perfil: ${serverMsg}`;
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-gray-50 py-12">
        <div className="container mx-auto px-4" style={{ maxWidth: '900px' }}>
          <h1 className="text-4xl font-bold text-primary-600 mb-8">Editar Perfil</h1>
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="row g-4">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Nombre *</label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    className="form-control"
                    disabled={loading}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Apellido *</label>
                  <input
                    type="text"
                    name="apellido"
                    value={formData.apellido}
                    onChange={handleChange}
                    className="form-control"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label className="form-label fw-semibold">Email (no editable)</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  className="form-control"
                  disabled
                  readOnly
                />
                <small className="text-muted">El email no puede modificarse desde esta pantalla.</small>
              </div>

              <div>
                <label className="form-label fw-semibold">Dirección</label>
                <input
                  type="text"
                  name="direccion"
                  value={formData.direccion}
                  onChange={handleChange}
                  className="form-control"
                  disabled={loading}
                />
              </div>

              <div className="d-flex gap-3 pt-2">
                <button type="submit" className="btn btn-primary fw-bold" disabled={loading}>
                  {loading ? '⏳ Guardando...' : '💾 Guardar Cambios'}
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

export default Profile;