import { storeApi } from './axiosConfig';

// Utilidades para normalizar productos de Xano al formato usado en la UI
const categoryMap = {
  1: 'vestimenta',
  2: 'accesorios',
  3: 'herramientas',
};

// Mapa inverso: nombre de categoría UI -> id de categoría Xano
const categoryReverseMap = {
  vestimenta: 1,
  accesorios: 2,
  herramientas: 3,
};

const sanitizeUrl = (url) =>
  typeof url === 'string' ? url.replace(/`/g, '').trim() : undefined;

const mapXanoProduct = (p) => {
  // Aceptar columnas 'image' (tipo imagen) o 'image_url' (json/string)
  const imageUrlRaw =
    p?.image?.url ||
    p?.image?.path ||
    p?.image_url?.url ||
    p?.image_url?.path ||
    (typeof p?.image_url === 'string' ? p.image_url : undefined) ||
    (typeof p?.image === 'string' ? p.image : undefined);
  const imageUrl = sanitizeUrl(imageUrlRaw);

  return {
    id: p.id,
    nombre: p.name,
    descripcion: p.description,
    precio: p.price,
    stock: p.stock,
    destacado: p.featured ?? false,
    activo: p.active ?? true,
    categoria: categoryMap[p.category_id] || 'herramientas',
    // Compatible con componentes actuales
    images: imageUrl ? [{ path: imageUrl }] : [],
    imagen: imageUrl,
    created_at: p.created_at,
    updated_at: p.updated_at,
  };
};

// Cache y deduplicación para evitar 429 por llamadas concurrentes
let productsCache = { ts: 0, data: [] };
let getAllInFlight = null;
const CACHE_TTL_MS = 10_000; // 10s

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// Invalida el cache de productos para forzar refetch tras mutaciones
const invalidateProductsCache = (removedId) => {
  try {
    if (Array.isArray(productsCache.data) && removedId != null) {
      productsCache.data = productsCache.data.filter((p) => p?.id !== removedId);
    } else {
      productsCache.data = [];
    }
    productsCache.ts = 0;
  } catch (_) {
    productsCache = { ts: 0, data: [] };
  }
};

// ============================================
// 🛍️ SERVICIO DE PRODUCTOS - XANO
// ============================================
// Este servicio maneja todas las operaciones CRUD de productos
// Conecta con los endpoints de Xano para gestión de productos
// ============================================

// Asegurar IDs enteros válidos para endpoints /product/{id}
const ensureIntId = (id, entity = 'producto') => {
  const str = String(id).trim();
  const intId = Number.parseInt(str, 10);
  if (!Number.isFinite(intId)) {
    throw new Error(`ID de ${entity} inválido: "${id}"`);
  }
  return intId;
};

const productService = {
  // ============================================
  // 📌 LISTAR TODOS LOS PRODUCTOS
  // ============================================
  // Endpoint de Xano: GET /product o /products
  // Query params opcionales: ?limit=10&offset=0&q=búsqueda
  // Respuesta de Xano: [ {...producto}, {...producto}, ... ]
  // ============================================
  getAllProducts: async (params = {}) => {
    try {
      console.log('🔄 Obteniendo productos desde la API de XANO...');
      // Dedup: si ya hay una llamada en curso, reutilizarla
      if (getAllInFlight) {
        const list = await getAllInFlight;
        const normalized = list.map(mapXanoProduct);
        return normalized;
      }

      // Cache fresco: reutilizar para evitar 429 de Xano
      const now = Date.now();
      if (productsCache.data?.length && now - productsCache.ts < CACHE_TTL_MS) {
        console.log('🗂️ Usando cache de productos (≤10s)');
        return productsCache.data.map(mapXanoProduct);
      }

      // Usar axios con baseURL dinámico (proxy en dev)
      const doFetch = async () => {
        const response = await storeApi.get('/product', { params });
        const data = response.data;
        // Xano puede devolver: [..] o { items: [..] } o { Items: [..] } o { data: [..] }
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data?.Items)
              ? data.Items
              : Array.isArray(data?.data)
                ? data.data
                : [];
        return list;
      };

      getAllInFlight = doFetch();
      let list;
      try {
        list = await getAllInFlight;
      } catch (error) {
        // Reintento suave en 429
        if (error.response?.status === 429) {
          console.warn('⏳ Rate limit (429), reintentando una vez...');
          await sleep(800);
          getAllInFlight = doFetch();
          list = await getAllInFlight;
        } else {
          throw error;
        }
      } finally {
        getAllInFlight = null;
      }

      // Actualizar cache
      productsCache = { ts: Date.now(), data: list };
      console.log('✅ Productos obtenidos desde XANO:', list);
      const normalized = list.map(mapXanoProduct);
      return normalized;
    } catch (error) {
      console.error('❌ Error al obtener productos:', error);
      console.log('Error al conectar con la API de XANO');
      return [];
    }
  },

  // ============================================
  // 📌 OBTENER UN PRODUCTO POR ID
  // ============================================
  // Endpoint de Xano: GET /product/{id}
  // Respuesta de Xano: { id, nombre, precio, descripcion, ... }
  // ============================================
  getProductById: async (id) => {
    try {
      const intId = ensureIntId(id);
      console.log(`🔄 Buscando producto ${intId} en la API de XANO...`);
      const response = await storeApi.get(`/product/${intId}`);
      const data = response.data;
      const product = Array.isArray(data) ? data[0] : data;
      if (!product) throw new Error(`Producto con ID ${intId} no encontrado`);
      console.log('✅ Producto encontrado en XANO:', product);
      return mapXanoProduct(product);
    } catch (error) {
      console.error(`❌ Error al obtener producto ${id}:`, error);
      console.log('Error al conectar con la API de XANO');
      return null;
    }
  },

  // ============================================
  // 📌 CREAR NUEVO PRODUCTO (SIN IMÁGENES)
  // ============================================
  // Endpoint de Xano: POST /product
  // Body: { nombre, precio, descripcion, categoria, stock }
  // Respuesta de Xano: { id, ...producto }
  // ============================================
  createProduct: async (productData) => {
    try {
      // Normalizar el payload al esquema de Xano
      const payload = {
        name: productData.name ?? productData.nombre ?? '',
        description: productData.description ?? productData.descripcion ?? '',
        price: productData.price ?? productData.precio ?? 0,
        stock: productData.stock ?? 0,
        featured: productData.featured ?? productData.destacado ?? false,
        active: productData.active ?? true,
      };
      const categoryId = productData.category_id ?? categoryReverseMap[productData.categoria];
      if (categoryId !== undefined) payload.category_id = categoryId;

      const response = await storeApi.post('/product', payload);
      invalidateProductsCache();
      return response.data;
    } catch (error) {
      console.error('Error al crear producto en Xano:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ACTUALIZAR PRODUCTO (SIN IMÁGENES)
  // ============================================
  // Endpoint de Xano: PATCH /product/{id}
  // Body: { nombre, precio, descripcion, ... }
  // Respuesta de Xano: { ...producto actualizado }
  // ============================================
  updateProduct: async (id, productData) => {
    try {
      // Normalizar el payload al esquema de Xano
      const payload = {
        name: productData.name ?? productData.nombre,
        description: productData.description ?? productData.descripcion,
        price: productData.price ?? productData.precio,
        stock: productData.stock,
        featured: productData.featured ?? productData.destacado,
        active: productData.active,
      };
      const categoryId = productData.category_id ?? categoryReverseMap[productData.categoria];
      if (categoryId !== undefined) payload.category_id = categoryId;

      const response = await storeApi.patch(`/product/${id}`, payload);
      invalidateProductsCache(id);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ELIMINAR PRODUCTO
  // ============================================
  // Endpoint de Xano: DELETE /product/{id}
  // ============================================
  deleteProduct: async (id) => {
    try {
      const intId = ensureIntId(id);
      console.log(`🗑️ Eliminando producto ID=${intId} en XANO...`);
      // Intento 1: DELETE real
      let response = await storeApi.delete(`/product/${intId}`);
      // Verificación: consultar si sigue existiendo
      try {
        const check = await storeApi.get(`/product/${intId}`);
        const exists = !!(check?.data);
        if (exists) {
          // Algunos backends usan soft-delete; aseguramos ocultarlo
          await storeApi.patch(`/product/${intId}`, { active: false });
        }
      } catch (checkErr) {
        // Si GET devuelve 404, se eliminó correctamente
      }
      invalidateProductsCache(intId);
      return response.data;
    } catch (error) {
      // Fallback: si DELETE no está implementado, aplicar soft-delete
      if (error.response?.status === 404 || error.response?.status === 405 || error.response?.status === 400) {
        try {
          const intId = ensureIntId(id);
          const res2 = await storeApi.patch(`/product/${intId}`, { active: false });
          invalidateProductsCache(intId);
          return res2.data;
        } catch (error2) {
          console.error('Error al realizar soft-delete del producto:', error2);
          throw error2;
        }
      }
      console.error('Error al eliminar producto:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 SUBIR IMÁGENES DE PRODUCTO
  // ============================================
  // Endpoint de Xano: POST /upload/image
  // Body: FormData con múltiples archivos en content[]
  // Respuesta de Xano: [ { path, name, size, mime, ... }, ... ]
  // ============================================
  uploadImages: async (files) => {
    try {
      // Intento 1: endpoint típico de Xano para imágenes
      const fd1 = new FormData();
      files.forEach((file) => {
        fd1.append('content[]', file);
      });
      try {
        const res1 = await storeApi.post('/upload/image', fd1, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const data = res1.data;
        return Array.isArray(data) ? data : (data ? [data] : []);
      } catch (err1) {
        // Si el endpoint no existe (404) o no acepta content[]
        if (err1.response?.status !== 404 && err1.response?.status !== 400) {
          throw err1;
        }
        console.warn('Fallback a /upload (content) por error en /upload/image:', err1?.response?.status);
        // Intento 2: endpoint genérico /upload, un solo archivo
        const fd2 = new FormData();
        const first = files[0];
        if (first) {
          fd2.append('content', first);
        }
        const res2 = await storeApi.post('/upload', fd2, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const data2 = res2.data;
        return Array.isArray(data2) ? data2 : (data2 ? [data2] : []);
      }
    } catch (error) {
      console.error('Error al subir imágenes:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 ACTUALIZAR IMÁGENES DE UN PRODUCTO
  // ============================================
  // Endpoint de Xano: PATCH /product/{id}
  // Body: { images: [ {...objeto completo de imagen}, ... ] }
  // ============================================
  updateProductImages: async (productId, images) => {
    try {
      // Usar la primera imagen
      const img = Array.isArray(images) ? images[0] : images;
      if (!img) return null;

      // Normalizar a objeto compatible (path/url)
      const normalized = typeof img === 'string'
        ? { path: sanitizeUrl(img) }
        : {
            // Mantener estructura completa si viene de Xano
            ...img,
            path: img.path ?? img.url ?? img?.image_url ?? img?.src,
            url: img.url ?? img.path,
          };

      // Enviar ambos campos para compatibilidad con distintos esquemas
      const payload = {
        image_url: normalized,
        image: normalized,
      };

      const response = await storeApi.patch(`/product/${productId}`, payload);
      invalidateProductsCache(productId);
      return response.data;
    } catch (error) {
      console.error('Error al actualizar imágenes del producto:', error);
      throw error;
    }
  },

  // ============================================
  // 📌 BUSCAR PRODUCTOS POR NOMBRE
  // ============================================
  // Si Xano soporta búsqueda con ?q=nombre
  // Si no, se filtra localmente en el frontend
  // ============================================
  searchProducts: async (searchTerm) => {
    try {
      // 🚨 XANO: Si tu endpoint soporta búsqueda con query param 'q'
      const response = await storeApi.get('/product', {
        params: { q: searchTerm },
      });
      return response.data;
    } catch (error) {
      // Si Xano no soporta búsqueda, obtenemos todos y filtramos localmente
      console.warn('Búsqueda no soportada por el backend, filtrando localmente');
      const allProducts = await productService.getAllProducts();
      return allProducts.filter((product) =>
        product.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
  },

  // ============================================
  // 📌 FILTRAR PRODUCTOS POR CATEGORÍA
  // ============================================
  filterByCategory: async (categoria) => {
    try {
      // 🚨 XANO: Ajusta según cómo manejes las categorías
      const response = await storeApi.get('/product', {
        params: { categoria },
      });
      return response.data;
    } catch (error) {
      // Filtrado local si Xano no lo soporta
      const allProducts = await productService.getAllProducts();
      return allProducts.filter((product) => product.categoria === categoria);
    }
  },
};

export default productService;

