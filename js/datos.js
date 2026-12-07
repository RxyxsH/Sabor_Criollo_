'use strict';

const SC = (() => {
  const K = {
    productos: 'sc_productos', categorias: 'sc_categorias', pedidos: 'sc_pedidos',
    reservas: 'sc_reservas', consultas: 'sc_consultas', clientes: 'sc_clientes',
    usuarios: 'sc_usuarios', sesion: 'sc_sesion', carrito: 'saborCriolloCarrito', init: 'sc_init',
  };
  const TOTAL_MESAS = 10;

  const CATEGORIAS = [
    { id: 1, nombre: 'Platos de fondo' }, { id: 2, nombre: 'Entradas' },
    { id: 3, nombre: 'Bebidas' }, { id: 4, nombre: 'Postres' },
  ];
  const PRODUCTOS = [
    { id: 1, categoriaId: 1, nombre: 'Lomo Saltado', descripcion: 'Tradicional plato peruano con carne, cebolla, tomate, ají amarillo y papas fritas.', precio: 22, imagen: 'lomo_saltado.jpg', destacado: true, activo: true },
    { id: 2, categoriaId: 1, nombre: 'Ají de Gallina', descripcion: 'Cremoso y con todo el sabor criollo: pechuga deshilachada en salsa de ají amarillo.', precio: 18, imagen: 'Aji-de-gallina.jpg', destacado: true, activo: true },
    { id: 3, categoriaId: 1, nombre: 'Arroz con Mariscos', descripcion: 'Fresco y lleno de sabor del mar: calamar, langostinos y conchas.', precio: 24, imagen: 'arroz-con-marizco.jpg', destacado: true, activo: true },
    { id: 4, categoriaId: 2, nombre: 'Causa Limeña', descripcion: 'Tradicional y deliciosa masa de papa amarilla rellena de pollo y palta.', precio: 16, imagen: 'causa-de-pollo-8v3ou9.avif', destacado: true, activo: true },
    { id: 5, categoriaId: 1, nombre: 'Tacacho con Cecina', descripcion: 'Plato amazónico de plátano verde machacado acompañado de cecina.', precio: 20, imagen: 'tacacho-con-cecina-.jpg', destacado: false, activo: true },
    { id: 6, categoriaId: 4, nombre: 'Picarones', descripcion: 'Anillos fritos de camote y zapallo bañados en miel de chancaca.', precio: 8, imagen: 'picarones.jpg', destacado: false, activo: true },
  ];

  const ADMIN = { id: 1, nombre: 'Administrador', apellido: 'Sabor Criollo', dni: '00000000', correo: 'admin@saborcriollo.pe',
    hash: '3eb3fe66b31e3b4d10fa70b5cad49c7112294af6ae4e476a1c405155d45aa121', rol: 'admin' };

  function leer(clave, porDefecto) {
    try {
      const dato = JSON.parse(localStorage.getItem(clave));
      return dato === null || dato === undefined ? porDefecto : dato;
    } catch (error) { return porDefecto; }
  }
  function guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (error) { console.warn('No se pudo guardar', clave); }
  }
  const siguienteId = (lista, campo = 'id') => lista.reduce((max, el) => Math.max(max, el[campo] || 0), 0) + 1;
  const fechaHoy = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  function sha256(texto) {
    const bytes = Array.from(new TextEncoder().encode(texto));
    const k = [];
    const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    for (let n = 2, c = 0; c < 64; n++) {
      let primo = true;
      for (let d = 2; d * d <= n; d++) if (n % d === 0) { primo = false; break; }
      if (primo) { k[c++] = (Math.cbrt(n) % 1 * 4294967296) | 0; }
    }
    const l = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (l >>> (i * 8)) & 255);
    const rotar = (x, n) => (x >>> n) | (x << (32 - n));
    for (let i = 0; i < bytes.length; i += 64) {
      const w = [];
      for (let j = 0; j < 16; j++) w[j] = (bytes[i + 4 * j] << 24) | (bytes[i + 4 * j + 1] << 16) | (bytes[i + 4 * j + 2] << 8) | bytes[i + 4 * j + 3];
      for (let j = 16; j < 64; j++) {
        const s0 = rotar(w[j - 15], 7) ^ rotar(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        const s1 = rotar(w[j - 2], 17) ^ rotar(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, hh] = h;
      for (let j = 0; j < 64; j++) {
        const t1 = (hh + (rotar(e, 6) ^ rotar(e, 11) ^ rotar(e, 25)) + ((e & f) ^ (~e & g)) + k[j] + w[j]) | 0;
        const t2 = ((rotar(a, 2) ^ rotar(a, 13) ^ rotar(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
      h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0;
    }
    return h.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  function sembrar() {
    if (leer(K.init, false)) return;
    const ayer = new Date(Date.now() - 86400000).toISOString();
    guardar(K.categorias, CATEGORIAS);
    guardar(K.productos, PRODUCTOS);
    guardar(K.usuarios, [ADMIN,
      { id: 2, nombre: 'Ana', apellido: 'Torres', dni: '45678912', correo: 'ana@ejemplo.com', hash: '', rol: 'cliente' },
      { id: 3, nombre: 'Carlos', apellido: 'Rojas', dni: '47891234', correo: 'carlos@ejemplo.com', hash: '', rol: 'cliente' }]);
    guardar(K.pedidos, [
      { id: 1, usuarioId: 2, cliente: 'Ana Torres', items: [{ nombre: 'Lomo Saltado', cantidad: 1, precio: 22 }, { nombre: 'Picarones', cantidad: 1, precio: 8 }], total: 35.4, estado: 'en_proceso', fecha: ayer },
      { id: 2, usuarioId: 3, cliente: 'Carlos Rojas', items: [{ nombre: 'Arroz con Mariscos', cantidad: 2, precio: 24 }], total: 56.64, estado: 'preparado', fecha: ayer },
      { id: 3, usuarioId: 2, cliente: 'Ana Torres', items: [{ nombre: 'Causa Limeña', cantidad: 1, precio: 16 }], total: 18.88, estado: 'entregado', fecha: ayer }]);
    const manana = new Date(Date.now() + 86400000 * 1).toISOString().slice(0, 10);
    const pasado = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
    guardar(K.reservas, [
      { id: 1, nombre: 'María López', fecha: manana, hora: '13:00', personas: 4, mesa: 4, estado: 'confirmada' },
      { id: 2, nombre: 'Jorge Ramírez', fecha: pasado, hora: '14:30', personas: 2, mesa: 2, estado: 'pendiente' }]);
    guardar(K.clientes, [{ id: 1, nombres: 'Cliente de Prueba', correo: 'cliente@ejemplo.com', telefono: '987654321' }]);
    guardar(K.consultas, [{ id: 1, clienteId: 1, asunto: 'Consulta sobre el menú', mensaje: 'Hola, quisiera saber si tienen opciones sin ají.', fecha: ayer }]);
    guardar(K.init, true);
  }
  sembrar();

  const imagenesActualizadas = {
    'lomo-saltado.jpg': 'lomo_saltado.jpg',
    'aji-de-gallina.jpg': 'Aji-de-gallina.jpg',
    'arroz-mariscos.jpg': 'arroz-con-marizco.jpg',
    'causa-limena.jpg': 'causa-de-pollo-8v3ou9.avif',
    'tacacho-cecina.jpg': 'tacacho-con-cecina-.jpg',
  };
  const productosGuardados = leer(K.productos, []);
  if (Array.isArray(productosGuardados)) {
    let cambioImagen = false;
    productosGuardados.forEach((producto) => {
      if (imagenesActualizadas[producto.imagen]) {
        producto.imagen = imagenesActualizadas[producto.imagen];
        cambioImagen = true;
      }
    });
    if (cambioImagen) guardar(K.productos, productosGuardados);
  }

  return {
    K, TOTAL_MESAS, leer, guardar, siguienteId, fechaHoy, sha256,
    categorias: () => leer(K.categorias, CATEGORIAS),
    productos: () => leer(K.productos, PRODUCTOS),
    pedidos: () => leer(K.pedidos, []),
    reservas: () => leer(K.reservas, []),
    consultas: () => leer(K.consultas, []),
    clientes: () => leer(K.clientes, []),
    usuarios: () => leer(K.usuarios, [ADMIN]),
    sesion: () => leer(K.sesion, null),
    carrito: () => { const c = leer(K.carrito, []); return Array.isArray(c) ? c : []; },
    flash: (texto) => { try { sessionStorage.setItem('sc_flash', texto); } catch (e) {   } },

    restablecer() {
      Object.values(K).forEach((clave) => { if (clave !== K.carrito) localStorage.removeItem(clave); });
      sembrar();
    },
  };
})();
