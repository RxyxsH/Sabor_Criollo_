'use strict';

const BASE = '';
const CLAVE_CARRITO = SC.K.carrito;

const botonMenu = document.getElementById('btnMenu');
const menuPrincipal = document.getElementById('menuPrincipal');

botonMenu.addEventListener('click', () => {
  const abierto = menuPrincipal.classList.toggle('abierto');
  botonMenu.setAttribute('aria-expanded', String(abierto));
  botonMenu.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
});

(function pintarSesion() {
  const lista = document.getElementById('listaMenu');
  const sesion = SC.sesion();
  const item = (...hijos) => { const li = document.createElement('li'); li.append(...hijos); lista.appendChild(li); return li; };
  const enlace = (texto, href, clase) => {
    const a = document.createElement('a');
    a.href = href; a.textContent = texto;
    if (clase) a.className = clase;
    return a;
  };

  if (sesion) {
    if (sesion.rol === 'admin') item(enlace('Panel', 'admin.html'));
    const usuario = item(); usuario.className = 'usuario'; usuario.textContent = sesion.nombre;
    const salir = enlace('Salir', '#', 'boton boton-chico');
    salir.addEventListener('click', (ev) => {
      ev.preventDefault();
      localStorage.removeItem(SC.K.sesion);
      SC.flash('Sesión cerrada correctamente.');
      window.location.href = 'index.html';
    });
    item(salir);
  } else {
    item(enlace('Iniciar sesión', 'login.html'));
    item(enlace('Registrarse', 'registro.html', 'boton boton-chico'));
  }
})();

menuPrincipal.querySelectorAll('a').forEach((enlace) => {
  enlace.addEventListener('click', () => {
    menuPrincipal.classList.remove('abierto');
    botonMenu.setAttribute('aria-expanded', 'false');
  });
});

const modal = document.getElementById('modal');
const modalContenido = document.getElementById('modalContenido');
let elementoPrevio = null;

function abrirModal(html) {
  elementoPrevio = document.activeElement;
  modalContenido.innerHTML = html;
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('abierto'));
  document.getElementById('modalCerrar').focus();
}

function cerrarModal() {
  modal.classList.remove('abierto');
  setTimeout(() => { modal.hidden = true; modalContenido.innerHTML = ''; }, 300);
  if (elementoPrevio) elementoPrevio.focus();
}

document.getElementById('modalCerrar').addEventListener('click', cerrarModal);
modal.addEventListener('click', (ev) => { if (ev.target === modal) cerrarModal(); });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !modal.hidden) cerrarModal(); });

function mostrarToast(texto) {
  const toast = document.getElementById('toast');
  toast.textContent = texto;
  toast.classList.add('visible');
  clearTimeout(mostrarToast.temporizador);
  mostrarToast.temporizador = setTimeout(() => toast.classList.remove('visible'), 2800);
}

try {
  const pendiente = sessionStorage.getItem('sc_flash');
  if (pendiente) { sessionStorage.removeItem('sc_flash'); mostrarToast(pendiente); }
} catch (error) {   }

function leerCarrito() { return SC.carrito(); }
function guardarCarrito(carrito) { SC.guardar(CLAVE_CARRITO, carrito); actualizarContador(); }
function actualizarContador() {
  document.getElementById('contadorCarrito').textContent = leerCarrito().reduce((s, i) => s + i.cantidad, 0);
}
function agregarAlCarrito(producto) {
  const carrito = leerCarrito();
  const existente = carrito.find((item) => item.id === producto.id);
  if (existente) existente.cantidad += 1; else carrito.push({ ...producto, cantidad: 1 });
  guardarCarrito(carrito);
  mostrarToast(`"${producto.nombre}" agregado al pedido`);
}
actualizarContador();

document.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.btn-agregar');
  if (!boton) return;
  agregarAlCarrito({ id: Number(boton.dataset.id), nombre: boton.dataset.nombre, precio: Number(boton.dataset.precio), imagen: boton.dataset.imagen });
  if (!modal.hidden) cerrarModal();
});

document.getElementById('btnBuscar').addEventListener('click', () => {
  const formulario = document.createElement('form');
  formulario.className = 'buscador';
  formulario.action = 'menu.html';
  formulario.method = 'get';
  formulario.setAttribute('role', 'search');
  const entrada = document.createElement('input');
  entrada.type = 'search'; entrada.name = 'q'; entrada.maxLength = 40;
  entrada.placeholder = 'Buscar un plato…';
  entrada.setAttribute('aria-label', 'Buscar un plato');
  const enviar = document.createElement('button');
  enviar.className = 'boton'; enviar.type = 'submit'; enviar.textContent = 'Buscar';
  formulario.append(entrada, enviar);
  abrirModal('');
  modalContenido.appendChild(formulario);
  entrada.focus();
});

const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) { entrada.target.classList.add('visible'); observador.unobserve(entrada.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.aparecer').forEach((el) => observador.observe(el));
