import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext.jsx';
import orderService from '../api/orderService';
import { toast } from 'react-toastify';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, getCartTotal, finalizeCheckout } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const subtotal = useMemo(() => getCartTotal(), [cart]);
  const iva = useMemo(() => Math.round(subtotal * 0.19), [subtotal]);
  const totalConIva = useMemo(() => subtotal + iva, [subtotal, iva]);

  const handleCheckout = async () => {
    if (processing) return;
    if (!cart.length) {
      toast.warn('Tu carrito está vacío');
      return;
    }
    // Abrir diálogo de confirmación
    setConfirmOpen(true);
  };

  const performCheckoutConfirmed = async () => {
    if (processing) return;
    try {
      setProcessing(true);

      const orderPayload = {
        user_id: isAuthenticated() && user ? user.id : null,
        subtotal,
        iva,
        total: totalConIva,
        estado: 'pendiente',
        status: 'pending',
      };

      // Crear orden en Xano
      const order = await orderService.createOrder(orderPayload);

      // Crear detalles de la orden por cada producto del carrito, con leve espera para evitar 429
      for (const item of cart) {
        await orderService.addOrderDetail({
          order_id: order.id,
          product_id: item.id,
          quantity: item.cantidad,
          cantidad: item.cantidad,
          price: item.precio,
        });
        await new Promise((res) => setTimeout(res, 120));
      }

      // Vaciar carrito y feedback
      await finalizeCheckout();
      toast.success(`Solicitud registrada. Orden #${order.id} creada como PENDIENTE.`);
      setConfirmOpen(false);
    } catch (error) {
      console.error('Error en checkout:', error);
      const msg = error?.response?.data?.message || error.message || 'No se pudo registrar la orden';
      toast.error(msg);
    } finally {
      setProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center p-8">
            <div className="text-8xl mb-4">🛒</div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Tu carrito está vacío
            </h2>
            <p className="text-gray-600 mb-8">
              ¡Agrega productos para comenzar a comprar!
            </p>
            <Link
              to="/productos"
              className="btn btn-primary btn-lg px-5 py-3 fw-bold"
              style={{ borderRadius: '50px' }}
            >
              🛍️ Ver Productos
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Modal de confirmación */}
      {confirmOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
            <div className="p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">Confirmar compra</h2>
              <p className="text-gray-600 mt-1">Revisa el resumen antes de confirmar.</p>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between text-gray-700">
                <span>Productos</span>
                <span className="font-semibold">{cart.reduce((sum, i) => sum + i.cantidad, 0)} unidades</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span className="font-semibold">${subtotal.toLocaleString('es-CL')}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>IVA (19%)</span>
                <span className="font-semibold">${iva.toLocaleString('es-CL')}</span>
              </div>
              <div className="flex justify-between text-gray-900 text-xl font-bold border-t pt-3">
                <span>Total</span>
                <span>${totalConIva.toLocaleString('es-CL')}</span>
              </div>
              <div className="text-sm text-gray-500">La orden se registrará como <span className="font-semibold">PENDIENTE</span> hasta evaluación del administrador.</div>
            </div>
            <div className="p-6 flex gap-3 justify-end border-t bg-gray-50 rounded-b-2xl">
              <button className="btn btn-outline-secondary fw-semibold" onClick={() => setConfirmOpen(false)} disabled={processing}>Cancelar</button>
              <button className="btn btn-primary fw-bold" onClick={performCheckoutConfirmed} disabled={processing}>{processing ? 'Procesando…' : 'Confirmar compra'}</button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold text-primary-600">Mi Carrito</h1>
            <button
              onClick={clearCart}
              className="text-red-600 hover:text-red-700 font-semibold"
            >
              Vaciar carrito
            </button>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Lista de productos */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl shadow-lg p-6 flex items-center space-x-6"
                >
                  <img
                    src={item.imagen}
                    alt={item.nombre}
                    className="w-24 h-24 object-cover rounded-xl"
                  />

                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      {item.nombre}
                    </h3>
                    <p className="text-2xl font-bold text-secondary-600">
                      ${item.precio.toLocaleString('es-CL')}
                    </p>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.cantidad - 1)}
                      className="btn btn-outline-secondary"
                      style={{ width: '40px', height: '40px' }}
                    >
                      -
                    </button>
                    <span className="fs-5 fw-bold mx-2" style={{ minWidth: '40px', textAlign: 'center' }}>
                      {item.cantidad}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.cantidad + 1)}
                      className="btn btn-outline-secondary"
                      style={{ width: '40px', height: '40px' }}
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="btn btn-danger btn-sm"
                    title="Eliminar"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>

            {/* Resumen */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  Resumen del Pedido
                </h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Productos</span>
                    <span className="font-semibold">{cart.reduce((sum, i) => sum + i.cantidad, 0)} unidades</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold">
                      ${subtotal.toLocaleString('es-CL')}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>IVA (19%)</span>
                    <span className="font-semibold">${iva.toLocaleString('es-CL')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Envío</span>
                    <span className="font-semibold text-green-600">Gratis</span>
                  </div>
                  <div className="border-t pt-4 flex justify-between text-xl font-bold text-gray-800">
                    <span>Total</span>
                    <span className="text-secondary-600">
                      ${totalConIva.toLocaleString('es-CL')}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  className="btn btn-primary w-100 py-3 fw-bold mb-3"
                  style={{ fontSize: '1.1rem' }}
                  disabled={processing}
                >
                  {processing ? 'Procesando…' : '✅ Finalizar compra'}
                </button>

                <Link
                  to="/productos"
                  className="btn btn-outline-primary w-100 fw-semibold"
                >
                  ← Seguir comprando
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Cart;

// Diálogo de confirmación (simple) dentro del mismo archivo para mantener cambios acotados
// Inserta el modal justo antes del export si está abierto

