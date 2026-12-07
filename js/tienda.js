'use strict';

const formatoSoles = (n) => `S/ ${Number(n).toFixed(2)}`;

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function botonAgregar(p, clase = 'boton') {
  const b = crear('button', `${clase} btn-agregar`, 'Agregar al pedido');
  Object.assign(b.dataset, { id: p.id, nombre: p.nombre, precio: p.precio, imagen: p.imagen });
  return b;
}

const contDestacados = document.getElementById('listaDestacados');
if (contDestacados) {
  SC.productos().filter((p) => p.destacado && p.activo).slice(0, 4).forEach((p) => {
    const tarjeta = crear('article', 'mini-plato');
    const img = document.createElement('img');
    img.src = `img/${p.imagen}`; img.alt = `Plato de ${p.nombre}`; img.width = 320; img.height = 200; img.loading = 'lazy';
    tarjeta.append(img, crear('h3', '', p.nombre), crear('p', '', p.descripcion), crear('span', 'precio', formatoSoles(p.precio)));
    contDestacados.appendChild(tarjeta);
  });
}

const listaPlatos = document.getElementById('listaPlatos');
if (listaPlatos) {
  const categorias = SC.categorias();
  const nombreCat = Object.fromEntries(categorias.map((c) => [c.id, c.nombre]));
  const iconos = { 1: 'fa-utensils', 2: 'fa-bowl-food', 3: 'fa-mug-hot', 4: 'fa-cookie-bite' };
  const termino = (new URLSearchParams(window.location.search).get('q') || '').trim().toLowerCase();
  let categoriaActual = 'todos';

  const pestanas = document.getElementById('pestanasCat');
  const lateral = document.getElementById('lateralCat');
  pestanas.appendChild(Object.assign(crear('button', 'filtro activo', 'Todos'), { }));
  pestanas.lastChild.dataset.categoria = 'todos';
  categorias.forEach((c) => {
    const pestana = crear('button', 'filtro', c.nombre); pestana.dataset.categoria = String(c.id);
    pestanas.appendChild(pestana);
    const lat = crear('button', '');
    lat.dataset.categoria = String(c.id);
    const icono = crear('i', `fa-solid ${iconos[c.id] || 'fa-utensils'}`); icono.setAttribute('aria-hidden', 'true');
    lat.append(icono, c.nombre);
    lateral.appendChild(lat);
  });

  SC.productos().filter((p) => p.activo).forEach((p) => {
    const tarjeta = crear('article', 'plato');
    tarjeta.dataset.categoria = String(p.categoriaId);
    tarjeta.dataset.nombre = p.nombre.toLowerCase();
    const caja = crear('div', 'plato-img');
    const img = document.createElement('img');
    img.src = `img/${p.imagen}`; img.alt = `Plato de ${p.nombre}`; img.width = 320; img.height = 200; img.loading = 'lazy';
    img.addEventListener('click', () => abrirDetalle(p, nombreCat[p.categoriaId] || ''));
    caja.appendChild(img);
    tarjeta.append(caja, crear('h3', '', p.nombre), crear('span', 'precio', formatoSoles(p.precio)), botonAgregar(p));
    listaPlatos.appendChild(tarjeta);
  });

  const sinResultados = document.getElementById('sinResultados');
  const botones = document.querySelectorAll('.filtro, .lateral button');
  const platos = listaPlatos.querySelectorAll('.plato');

  function aplicarFiltros() {
    let visibles = 0;
    platos.forEach((plato) => {
      const ok = (categoriaActual === 'todos' || plato.dataset.categoria === categoriaActual)
        && (termino === '' || plato.dataset.nombre.includes(termino));
      plato.classList.toggle('oculto', !ok);
      if (ok) visibles += 1;
    });
    sinResultados.hidden = visibles > 0;
  }
  botones.forEach((boton) => boton.addEventListener('click', () => {
    categoriaActual = boton.dataset.categoria;
    botones.forEach((b) => b.classList.toggle('activo', b.dataset.categoria === categoriaActual));
    aplicarFiltros();
  }));
  aplicarFiltros();

  function abrirDetalle(p, categoria) {
    const contenedor = document.createElement('div');
    const foto = document.createElement('img');
    foto.src = `img/${p.imagen}`; foto.alt = `Plato de ${p.nombre}`;
    const cuerpo = crear('div', 'modal-cuerpo');
    const titulo = crear('h2', '', p.nombre); titulo.id = 'modalTitulo';
    cuerpo.append(crear('span', 'etiqueta', categoria), titulo, crear('p', '', p.descripcion),
      crear('span', 'precio', formatoSoles(p.precio)), botonAgregar(p, 'boton boton-bloque'));
    contenedor.append(foto, cuerpo);
    abrirModal('');
    modalContenido.appendChild(contenedor);
  }
}

document.querySelectorAll('#galeria figure').forEach((figura) => {
  const abrir = () => {
    const original = figura.querySelector('img');
    const ampliada = document.createElement('img');
    ampliada.src = original.src; ampliada.alt = original.alt;
    const pie = crear('p', 'modal-cuerpo', figura.querySelector('figcaption').textContent);
    pie.style.margin = '0'; pie.id = 'modalTitulo';
    abrirModal('');
    modalContenido.append(ampliada, pie);
  };
  figura.addEventListener('click', abrir);
  figura.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(); } });
});
