import React, { createContext, useState, useContext, useEffect } from 'react';
import { toast } from 'react-toastify';
import cartService from '../api/cartService';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [serverCartId, setServerCartId] = useState(null);
  const { user, isAuthenticated } = useAuth();

  // Cargar carrito desde localStorage al iniciar
  useEffect(() => {
    const savedCart = localStorage.getItem('carrito');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error al cargar carrito:', error);
        localStorage.removeItem('carrito');
      }
    }
  }, []);

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(cart));
  }, [cart]);

  // Asegurar carrito activo en servidor para el usuario autenticado
  useEffect(() => {
    const ensureServerCart = async () => {
      if (!user || !isAuthenticated()) {
        setServerCartId(null);
        return;
      }
      try {
        const carts = await cartService.getAllCarts();
        const activeCart = Array.isArray(carts)
          ? carts.find((c) => c.user_id === user.id && c.active)
          : null;
        let cartRecord = activeCart;
        if (!activeCart) {
          cartRecord = await cartService.createCart({
            user_id: user.id,
            total: 0,
            active: true,
            status: 'pending',
          });
        }
        if (cartRecord && cartRecord.id) {
          setServerCartId(cartRecord.id);
        }
      } catch (error) {
        console.error('Error al asegurar carrito en servidor:', error);
      }
    };
    ensureServerCart();
  }, [user, isAuthenticated]);

  const getArrayTotal = (arr) => arr.reduce((total, item) => total + item.precio * item.cantidad, 0);

  const findCartDetailByProductId = async (productId) => {
    if (!serverCartId) return null;
    try {
      const details = await cartService.getCartDetails({ cart_id: serverCartId });
      if (Array.isArray(details)) {
        return details.find((d) => d.product_id === productId || d.product?.id === productId);
      }
    } catch (error) {
      console.error('Error buscando detalle del carrito:', error);
    }
    return null;
  };

  const addToCart = (product, cantidad = 1) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      let nextCart;
      if (existingItem) {
        nextCart = prevCart.map((item) =>
          item.id === product.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
        toast.success('Cantidad actualizada en el carrito');
      } else {
        nextCart = [
          ...prevCart,
          {
            id: product.id,
            nombre: product.nombre,
            precio: product.precio,
            imagen: product.imagen || product.images?.[0]?.path || '',
            cantidad,
          },
        ];
        toast.success('Producto agregado al carrito');
      }

      const newTotal = getArrayTotal(nextCart);
      if (serverCartId && isAuthenticated()) {
        (async () => {
          try {
            const detail = existingItem
              ? await findCartDetailByProductId(product.id)
              : null;

            if (detail && detail.id) {
              await cartService.updateCartItem(detail.id, {
                quantity: existingItem.cantidad + cantidad,
                cantidad: existingItem.cantidad + cantidad,
                price: product.precio,
              });
            } else {
              await cartService.addItemToCart({
                cart_id: serverCartId,
                product_id: product.id,
                quantity: cantidad,
                cantidad,
                price: product.precio,
              });
            }
            await cartService.updateCart(serverCartId, { total: newTotal, status: 'pending', active: true });
          } catch (error) {
            console.error('Error al sincronizar carrito (add):', error);
            toast.error('No se pudo sincronizar el carrito con el servidor');
          }
        })();
      }

      return nextCart;
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => {
      const nextCart = prevCart.filter((item) => item.id !== productId);
      const newTotal = getArrayTotal(nextCart);

      if (serverCartId && isAuthenticated()) {
        (async () => {
          try {
            const detail = await findCartDetailByProductId(productId);
            if (detail && detail.id) {
              await cartService.deleteCartItem(detail.id);
            }
            await cartService.updateCart(serverCartId, { total: newTotal, status: 'pending', active: true });
          } catch (error) {
            console.error('Error al sincronizar carrito (remove):', error);
          }
        })();
      }

      toast.success('Producto eliminado del carrito');
      return nextCart;
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCart((prevCart) => {
      const nextCart = prevCart.map((item) =>
        item.id === productId ? { ...item, cantidad: newQuantity } : item
      );
      const newTotal = getArrayTotal(nextCart);

      if (serverCartId && isAuthenticated()) {
        (async () => {
          try {
            const detail = await findCartDetailByProductId(productId);
            if (detail && detail.id) {
              await cartService.updateCartItem(detail.id, {
                quantity: newQuantity,
                cantidad: newQuantity,
              });
            }
            await cartService.updateCart(serverCartId, { total: newTotal, status: 'pending', active: true });
          } catch (error) {
            console.error('Error al sincronizar carrito (updateQuantity):', error);
          }
        })();
      }

      return nextCart;
    });
  };

  const clearCart = () => {
    setCart((prevCart) => {
      if (serverCartId && isAuthenticated()) {
        (async () => {
          try {
            const details = await cartService.getCartDetails({ cart_id: serverCartId });
            if (Array.isArray(details)) {
              for (const d of details) {
                if (d && d.id) {
                  await cartService.deleteCartItem(d.id);
                }
              }
            }
            await cartService.updateCart(serverCartId, { total: 0, status: 'cleared', active: true });
          } catch (error) {
            console.error('Error al sincronizar carrito (clear):', error);
          }
        })();
      }

      toast.success('Carrito vaciado');
      return [];
    });
  };

  // Finalizar checkout: limpiar carrito local y marcar el carrito del servidor como completado
  const finalizeCheckout = async () => {
    try {
      if (serverCartId && isAuthenticated()) {
        try {
          const details = await cartService.getCartDetails({ cart_id: serverCartId });
          if (Array.isArray(details)) {
            for (const d of details) {
              if (d && d.id) {
                await cartService.deleteCartItem(d.id);
              }
            }
          }
          await cartService.updateCart(serverCartId, { total: 0, status: 'completed', estado: 'pagado', active: false });
        } catch (error) {
          console.error('Error al finalizar checkout en servidor:', error);
        }
      }
    } finally {
      setCart([]);
      toast.success('Compra realizada. ¡Gracias por tu pedido!');
    }
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.precio * item.cantidad, 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.cantidad, 0);
  };

  const isInCart = (productId) => {
    return cart.some((item) => item.id === productId);
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    finalizeCheckout,
    getCartTotal,
    getCartCount,
    isInCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export default CartContext;