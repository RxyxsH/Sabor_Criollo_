'use strict';

const sesionAdmin = SC.sesion();
if (!sesionAdmin || sesionAdmin.rol !== 'admin') {
  SC.flash('Debes iniciar sesión como administrador.');
  window.location.href = 'login.html';
}

const contenido = document.getElementById('adminContenido');
const SECCIONES = {
  dashboard: ['Panel de administración', 'Resumen general del restaurante'],
  productos: ['Productos', 'Agrega, edita u oculta los platos del menú'],
  categorias: ['Categorías', 'Administra las categorías del menú'],
  pedidos: ['Pedidos', 'Gestiona el estado de los pedidos'],
  reservas: ['Reservas', 'Gestiona las reservas de mesas'],
  clientes: ['Clientes', 'Clientes registrados'],
  consultas: ['Consultas', 'Consultas recibidas desde el formulario de contacto'],
};
const ESTADOS_PEDIDO = { en_proceso: 'En proceso', preparado: 'Preparado', entregado: 'Entregado', cancelado: 'Cancelado' };
const ESTADOS_RESERVA = { pendiente: 'Pendiente', confirmada: 'Confirmada', cancelada: 'Cancelada' };
const IMAGENES = ['lomo_saltado.jpg', 'Aji-de-gallina.jpg', 'arroz-con-marizco.jpg', 'causa-de-pollo-8v3ou9.avif', 'tacacho-con-cecina-.jpg', 'picarones.jpg', 'hero.jpg', 'reserva.jpg'];
let edicionProducto = null;

function h(etiqueta, atributos = {}, ...hijos) {
  const el = document.createElement(etiqueta);
  Object.entries(atributos).forEach(([k, v]) => {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== false && v !== null && v !== undefined) el.setAttribute(k, v === true ? '' : v);
  });
  hijos.flat().forEach((hijo) => { if (hijo !== null && hijo !== undefined) el.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo))); });
  return el;
}
const fechaCorta = (iso) => { const d = new Date(iso); return d.toLocaleDateString('es-PE'); };
const fechaHora = (iso) => new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
const etiqueta = (clase, texto) => h('span', { class: `etiqueta ${clase}` }, texto);
const idPedido = (n) => `#${String(n).padStart(4, '0')}`;

function tabla(cabeceras, filas, vacio) {
  const cuerpo = filas.length ? filas : [h('tr', {}, h('td', { colspan: cabeceras.length }, vacio))];
  return h('section', { class: 'panel' }, h('table', {},
    h('thead', {}, h('tr', {}, cabeceras.map((c) => h('th', {}, c)))), h('tbody', {}, cuerpo)));
}

function selectorEstado(estados, actual, alGuardar) {
  const select = h('select', { 'aria-label': 'Nuevo estado' }, Object.entries(estados).map(([v, t]) => h('option', { value: v, selected: v === actual }, t)));
  return h('div', { class: 'form-inline' }, select, h('button', { onclick: () => alGuardar(select.value) }, 'OK'));
}

function dashboard() {
  const productos = SC.productos().filter((p) => p.activo).length;
  const pedidos = SC.pedidos();
  const reservas = SC.reservas().filter((r) => r.estado !== 'cancelada');
  const clientes = SC.usuarios().filter((u) => u.rol === 'cliente').length;
  const tarjeta = (icono, texto, valor) => h('div', { class: 'tarjeta-dato' }, h('i', { class: `fa-solid ${icono}`, 'aria-hidden': 'true' }), h('span', {}, texto), h('strong', {}, valor));

  const recientes = [...pedidos].sort((a, b) => b.id - a.id).slice(0, 5).map((p) => h('tr', {},
    h('td', {}, idPedido(p.id)), h('td', {}, p.cliente), h('td', {}, fechaCorta(p.fecha)), h('td', {}, etiqueta(p.estado, ESTADOS_PEDIDO[p.estado]))));
  const proximas = reservas.filter((r) => r.fecha >= SC.fechaHoy()).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)).slice(0, 5)
    .map((r) => h('tr', {}, h('td', {}, r.nombre), h('td', {}, r.fecha.split('-').reverse().join('/')), h('td', {}, r.hora), h('td', {}, r.mesa)));

  const panel = (titulo, enlace, cab, filas, vacio) => h('section', { class: 'panel' },
    h('div', { class: 'panel-cab' }, h('h2', {}, titulo), h('a', { href: `#${enlace}` }, 'Ver todos')),
    h('table', {}, h('thead', {}, h('tr', {}, cab.map((c) => h('th', {}, c)))), h('tbody', {}, filas.length ? filas : h('tr', {}, h('td', { colspan: cab.length }, vacio)))));

  return [
    h('div', { class: 'admin-tarjetas' }, tarjeta('fa-utensils', 'Productos', productos), tarjeta('fa-bag-shopping', 'Pedidos', pedidos.length),
      tarjeta('fa-calendar-check', 'Reservas', reservas.length), tarjeta('fa-users', 'Clientes', clientes)),
    h('div', { class: 'admin-doble' },
      panel('Pedidos recientes', 'pedidos', ['N.º Pedido', 'Cliente', 'Fecha', 'Estado'], recientes, 'Sin pedidos aún.'),
      panel('Reservas próximas', 'reservas', ['Cliente', 'Fecha', 'Hora', 'Mesa'], proximas, 'Sin reservas próximas.')),
  ];
}

function pedidos() {
  const filas = [...SC.pedidos()].sort((a, b) => b.id - a.id).map((p) => h('tr', {},
    h('td', {}, idPedido(p.id)), h('td', {}, p.cliente), h('td', {}, p.items.map((i) => `${i.cantidad}x ${i.nombre}`).join(', ')),
    h('td', {}, `S/ ${p.total.toFixed(2)}`), h('td', {}, etiqueta(p.estado, ESTADOS_PEDIDO[p.estado])), h('td', {}, fechaHora(p.fecha)),
    h('td', {}, selectorEstado(ESTADOS_PEDIDO, p.estado, (estado) => {
      const lista = SC.pedidos(); lista.find((x) => x.id === p.id).estado = estado; SC.guardar(SC.K.pedidos, lista);
      mostrarToast('Estado del pedido actualizado.'); pintar();
    }))));
  return tabla(['N.º', 'Cliente', 'Detalle', 'Total', 'Estado', 'Fecha', 'Cambiar'], filas, 'Aún no hay pedidos.');
}

function reservas() {
  const filas = [...SC.reservas()].sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).map((r) => h('tr', {},
    h('td', {}, `#${r.id}`), h('td', {}, r.nombre), h('td', {}, r.fecha.split('-').reverse().join('/')), h('td', {}, r.hora),
    h('td', {}, r.personas), h('td', {}, r.mesa), h('td', {}, etiqueta(r.estado, ESTADOS_RESERVA[r.estado])),
    h('td', {}, selectorEstado(ESTADOS_RESERVA, r.estado, (estado) => {
      const lista = SC.reservas(); lista.find((x) => x.id === r.id).estado = estado; SC.guardar(SC.K.reservas, lista);
      mostrarToast('Estado de la reserva actualizado.'); pintar();
    }))));
  return tabla(['N.º', 'Cliente', 'Fecha', 'Hora', 'Personas', 'Mesa', 'Estado', 'Cambiar'], filas, 'Aún no hay reservas.');
}

function productos() {
  const cats = SC.categorias();
  const lista = SC.productos();
  const ed = edicionProducto ? lista.find((p) => p.id === edicionProducto) : null;
  const campo = (id, etiquetaTxt, control, clase = '') => h('div', { class: `campo ${clase}` }, h('label', { for: id }, etiquetaTxt), control);

  const form = h('form', { class: 'form-admin', onsubmit: (ev) => {
    ev.preventDefault();
    const datos = {
      nombre: form.nombre.value.trim(), descripcion: form.descripcion.value.trim(), precio: Number(form.precio.value),
      categoriaId: Number(form.categoria.value), imagen: form.imagen.value, destacado: form.destacado.checked,
    };
    if (datos.nombre.length < 2 || datos.descripcion.length < 5 || !(datos.precio >= 0.5 && datos.precio <= 999)) {
      mostrarToast('Revisa los datos: nombre, descripción y precio (0.50 a 999).'); return;
    }
    const todos = SC.productos();
    if (ed) Object.assign(todos.find((p) => p.id === ed.id), datos);
    else todos.push({ id: SC.siguienteId(todos), activo: true, ...datos });
    SC.guardar(SC.K.productos, todos);
    mostrarToast('Producto guardado correctamente.');
    edicionProducto = null; pintar();
  } },
    campo('p_nombre', 'Nombre', h('input', { id: 'p_nombre', name: 'nombre', required: true, maxlength: 80, value: ed ? ed.nombre : '' })),
    campo('p_cat', 'Categoría', h('select', { id: 'p_cat', name: 'categoria' }, cats.map((c) => h('option', { value: c.id, selected: ed && ed.categoriaId === c.id }, c.nombre)))),
    campo('p_precio', 'Precio (S/)', h('input', { id: 'p_precio', name: 'precio', type: 'number', step: '0.10', min: '0.5', max: '999', required: true, value: ed ? ed.precio : '' })),
    campo('p_img', 'Imagen', h('select', { id: 'p_img', name: 'imagen' }, IMAGENES.map((i) => h('option', { value: i, selected: ed && ed.imagen === i }, i)))),
    campo('p_desc', 'Descripción', h('input', { id: 'p_desc', name: 'descripcion', required: true, maxlength: 255, value: ed ? ed.descripcion : '' }), 'ancho'),
    h('label', { class: 'chk' }, h('input', { type: 'checkbox', name: 'destacado', checked: ed && ed.destacado }), ' Plato destacado (inicio)'),
    h('button', { class: 'boton', type: 'submit' }, ed ? 'Guardar cambios' : 'Agregar producto'));

  const nombreCat = Object.fromEntries(cats.map((c) => [c.id, c.nombre]));
  const filas = lista.map((p) => h('tr', {},
    h('td', {}, h('img', { class: 'mini-foto', src: `img/${p.imagen}`, alt: '' })),
    h('td', {}, p.nombre, p.destacado ? etiqueta('', '★') : null), h('td', {}, nombreCat[p.categoriaId] || '—'),
    h('td', {}, `S/ ${p.precio.toFixed(2)}`), h('td', {}, etiqueta(p.activo ? 'activo' : 'oculto', p.activo ? 'Activo' : 'Oculto')),
    h('td', { class: 'acciones-fila' },
      h('button', { class: 'btn-mini claro', onclick: () => { edicionProducto = p.id; pintar(); window.scrollTo(0, 0); } }, 'Editar'),
      h('button', { class: 'btn-mini', onclick: () => { const t = SC.productos(); const x = t.find((q) => q.id === p.id); x.activo = !x.activo; SC.guardar(SC.K.productos, t); pintar(); } }, p.activo ? 'Ocultar' : 'Mostrar'),
      h('button', { class: 'btn-mini peligro', onclick: () => {
        if (!confirm('¿Eliminar este producto?')) return;
        SC.guardar(SC.K.productos, SC.productos().filter((q) => q.id !== p.id));
        mostrarToast('Producto eliminado.'); pintar();
      } }, 'Eliminar'))));

  return [
    h('section', { class: 'panel', style: 'margin-bottom:1rem' },
      h('div', { class: 'panel-cab' }, h('h2', {}, ed ? `Editar producto #${ed.id}` : 'Nuevo producto'),
        ed ? h('a', { href: '#productos', onclick: () => { edicionProducto = null; setTimeout(pintar); } }, 'Cancelar') : null), form),
    tabla(['Foto', 'Producto', 'Categoría', 'Precio', 'Estado', 'Acciones'], filas, 'Aún no hay productos.'),
  ];
}

function categorias() {
  const cats = SC.categorias();
  const form = h('form', { class: 'form-admin', onsubmit: (ev) => {
    ev.preventDefault();
    const nombre = form.nombre.value.trim();
    if (nombre.length < 2) return;
    const lista = SC.categorias();
    if (lista.some((c) => c.nombre.toLowerCase() === nombre.toLowerCase())) { mostrarToast('Ya existe una categoría con ese nombre.'); return; }
    lista.push({ id: SC.siguienteId(lista), nombre });
    SC.guardar(SC.K.categorias, lista); mostrarToast('Categoría guardada.'); pintar();
  } }, h('div', { class: 'campo' }, h('label', { for: 'c_nombre' }, 'Nombre'), h('input', { id: 'c_nombre', name: 'nombre', required: true, maxlength: 50 })),
    h('button', { class: 'boton', type: 'submit' }, 'Agregar categoría'));

  const productos = SC.productos();
  const filas = cats.map((c) => {
    const entrada = h('input', { value: c.nombre, maxlength: 50, 'aria-label': `Nombre de la categoría ${c.id}`, style: 'padding:.25rem .4rem;border:1px solid var(--borde);border-radius:6px' });
    return h('tr', {}, h('td', {}, c.id),
      h('td', {}, h('div', { class: 'form-inline' }, entrada, h('button', { onclick: () => {
        const nombre = entrada.value.trim(); if (nombre.length < 2) return;
        const lista = SC.categorias(); lista.find((x) => x.id === c.id).nombre = nombre; SC.guardar(SC.K.categorias, lista); mostrarToast('Categoría guardada.'); pintar();
      } }, 'Guardar'))),
      h('td', {}, productos.filter((p) => p.categoriaId === c.id).length),
      h('td', { class: 'acciones-fila' }, h('button', { class: 'btn-mini peligro', onclick: () => {
        if (productos.some((p) => p.categoriaId === c.id)) { mostrarToast('No se puede eliminar: la categoría tiene productos.'); return; }
        if (!confirm('¿Eliminar esta categoría?')) return;
        SC.guardar(SC.K.categorias, SC.categorias().filter((x) => x.id !== c.id)); mostrarToast('Categoría eliminada.'); pintar();
      } }, 'Eliminar')));
  });
  return [h('section', { class: 'panel', style: 'margin-bottom:1rem' }, h('div', { class: 'panel-cab' }, h('h2', {}, 'Nueva categoría')), form),
    tabla(['N.º', 'Categoría', 'Productos', 'Acciones'], filas, 'Sin categorías.')];
}

function clientes() {
  const filas = SC.usuarios().filter((u) => u.rol === 'cliente').map((u) => h('tr', {},
    h('td', {}, u.id), h('td', {}, `${u.nombre} ${u.apellido}`), h('td', {}, u.dni), h('td', {}, u.correo)));
  return tabla(['N.º', 'Nombre', 'DNI', 'Correo'], filas, 'Aún no hay clientes registrados.');
}

function consultas() {
  const cli = SC.clientes();
  const filas = [...SC.consultas()].sort((a, b) => b.id - a.id).map((q) => {
    const c = cli.find((x) => x.id === q.clienteId) || { nombres: '—', correo: '', telefono: '' };
    return h('tr', {}, h('td', {}, q.id), h('td', {}, c.nombres), h('td', {}, c.correo, h('br'), c.telefono), h('td', {}, q.asunto), h('td', {}, q.mensaje), h('td', {}, fechaHora(q.fecha)));
  });
  return tabla(['N.º', 'Cliente', 'Contacto', 'Asunto', 'Mensaje', 'Fecha'], filas, 'Aún no hay consultas.');
}

const VISTAS = { dashboard, pedidos, reservas, productos, categorias, clientes, consultas };

function pintar() {
  const clave = window.location.hash.slice(1);
  const seccion = SECCIONES[clave] ? clave : 'dashboard';
  document.getElementById('adminTitulo').textContent = SECCIONES[seccion][0];
  document.getElementById('adminSub').textContent = SECCIONES[seccion][1];
  document.querySelectorAll('.admin-lateral nav a').forEach((a) => {
    const activo = a.getAttribute('href') === `#${seccion}`;
    a.classList.toggle('activo', activo);
    if (activo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  contenido.replaceChildren(...[].concat(VISTAS[seccion]()));
}

window.addEventListener('hashchange', () => { edicionProducto = null; pintar(); });
document.getElementById('btnRestablecer').addEventListener('click', () => {
  if (!confirm('¿Restablecer todos los datos de demostración?')) return;
  SC.restablecer(); mostrarToast('Datos de demostración restablecidos.'); pintar();
});
document.getElementById('btnSalirAdmin').addEventListener('click', (ev) => {
  ev.preventDefault(); localStorage.removeItem(SC.K.sesion); SC.flash('Sesión cerrada correctamente.'); window.location.href = 'index.html';
});
pintar();
