import React, { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import orderService from '../api/orderService';

const STATUS_LABELS = {
  pendiente: { label: 'Pendientes', color: 'bg-warning text-dark' },
  aprobado: { label: 'Aceptados', color: 'bg-success' },
  rechazado: { label: 'Rechazados', color: 'bg-danger' },
  entregado: { label: 'Entregados', color: 'bg-primary' },
  desconocido: { label: 'Desconocido', color: 'bg-secondary' },
};

function normalizeStatus(order) {
  const rawField = order?.estado ?? order?.status ?? order?.state ?? order?.order_status ?? '';
  const raw = String(rawField).trim().toLowerCase();
  if (!raw) return 'pendiente';
  if (raw.includes('pend')) return 'pendiente';
  // Tratar valores previos como 'pagado'/'paid' como pendientes hasta que el admin cambie
  if (raw.includes('paid') || raw.includes('paga') || raw.includes('pagad')) return 'pendiente';
  if (raw.includes('aprob') || raw.includes('acept')) return 'aprobado';
  if (raw.includes('rechaz')) return 'rechazado';
  if (raw.includes('entre') || raw.includes('entreg')) return 'entregado';
  // Cualquier otro valor pasa a pendiente por defecto
  return 'pendiente';
}

const MyOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('todos');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = user?.id ? { user_id: user.id } : {};
        const data = await orderService.getAllOrders(params);
        const list = Array.isArray(data) ? data : [];
        setOrders(list);
      } catch (e) {
        setError(e);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id]);

  const ordersWithStatus = useMemo(
    () => orders.map((o) => ({ ...o, _status: normalizeStatus(o) })),
    [orders]
  );

  const counts = useMemo(() => {
    return ordersWithStatus.reduce(
      (acc, o) => {
        acc.total += 1;
        acc[o._status] = (acc[o._status] || 0) + 1;
        return acc;
      },
      { total: 0 }
    );
  }, [ordersWithStatus]);

  const filtered = useMemo(() => {
    if (activeFilter === 'todos') return ordersWithStatus;
    return ordersWithStatus.filter((o) => o._status === activeFilter);
  }, [ordersWithStatus, activeFilter]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-gray-50 py-10">
        <div className="container mx-auto px-4" style={{ maxWidth: '1100px' }}>
          <h1 className="text-4xl font-bold text-primary-600 mb-6">Mis Pedidos</h1>
          <p className="text-gray-600 mb-6">Visualiza el estado de tus pedidos gestionados por administración.</p>

          {/* Resumen */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow p-4">
              <div className="text-sm text-gray-500">Total</div>
              <div className="text-2xl font-bold">{counts.total}</div>
            </div>
            {['pendiente','aprobado','rechazado','entregado'].map((key) => (
              <div key={key} className="bg-white rounded-xl shadow p-4">
                <div className="text-sm text-gray-500">{STATUS_LABELS[key].label}</div>
                <div className="text-2xl font-bold">{counts[key] || 0}</div>
              </div>
            ))}
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-2xl shadow p-4 mb-6">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'todos', label: 'Todos' },
                { key: 'pendiente', label: 'Pendientes' },
                { key: 'aprobado', label: 'Aprobados' },
                { key: 'rechazado', label: 'Rechazados' },
                { key: 'entregado', label: 'Entregados' },
              ].map((f) => (
                <button
                  key={f.key}
                  className={`btn ${activeFilter === f.key ? 'btn-primary' : 'btn-outline-primary'} fw-semibold`}
                  onClick={() => setActiveFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Lista */}
          <div className="bg-white rounded-2xl shadow p-2 md:p-4">
            {loading ? (
              <div className="text-center py-8">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Cargando...</span>
                </div>
              </div>
            ) : error ? (
              <div className="alert alert-danger m-3">
                Ocurrió un error al cargar tus pedidos.
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-gray-600">No hay pedidos para este filtro.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((order) => (
                  <div key={order.id} className="d-flex justify-content-between align-items-center p-3 bg-gray-50 rounded-xl">
                    <div>
                      <div className="fw-bold">Pedido #{order.id}</div>
                      <small className="text-muted">{(() => {
                        const v = order.created_at;
                        if (!v) return '-';
                        const s = String(v);
                        const n = Number(s);
                        const d = !Number.isNaN(n) ? new Date(n > 1e12 ? n : n * 1000) : new Date(s);
                        return isNaN(d.getTime())
                          ? s
                          : d.toLocaleString('es-CL', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
                      })()}</small>
                    </div>
                    <div className="text-end">
                      <div className="fw-bold">${(order.total ?? 0).toLocaleString('es-CL')}</div>
                      <span className={`badge ${STATUS_LABELS[order._status]?.color || STATUS_LABELS.desconocido.color}`}>
                        {STATUS_LABELS[order._status]?.label || 'Desconocido'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MyOrders;