'use strict';

function avisoFormulario(formulario, tipo, texto) {
  let caja = formulario.querySelector('.aviso-form');
  if (!caja) {
    caja = document.createElement('div');
    caja.setAttribute('role', 'alert');
    formulario.insertBefore(caja, formulario.querySelector('h2').nextSibling);
  }
  caja.className = `aviso-form alerta alerta-${tipo}`;
  caja.textContent = texto;
  caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

const filasCarrito = document.getElementById('filasCarrito');
if (filasCarrito) {
  const vistaVacia = document.getElementById('carritoVacio');
  const vistaContenido = document.getElementById('carritoContenido');
  const celda = (contenido) => {
    const td = document.createElement('td');
    if (contenido instanceof Node) td.appendChild(contenido); else td.textContent = contenido;
    return td;
  };

  function dibujarCarrito() {
    const carrito = leerCarrito();
    vistaVacia.hidden = carrito.length > 0;
    vistaContenido.hidden = carrito.length === 0;
    filasCarrito.replaceChildren();
    let subtotal = 0;

    carrito.forEach((item) => {
      subtotal += item.precio * item.cantidad;
      const fila = document.createElement('tr');

      const producto = document.createElement('div');
      producto.style.cssText = 'display:flex;align-items:center;gap:.7rem';
      const foto = document.createElement('img');
      foto.src = `img/${item.imagen}`; foto.alt = ''; foto.width = 48; foto.height = 36;
      foto.style.cssText = 'border-radius:4px;object-fit:cover';
      const nombre = document.createElement('span'); nombre.textContent = item.nombre;
      producto.append(foto, nombre);

      const control = document.createElement('div'); control.className = 'cantidad';
      const menos = document.createElement('button'); menos.textContent = '−';
      menos.setAttribute('aria-label', `Quitar una unidad de ${item.nombre}`);
      menos.addEventListener('click', () => cambiarCantidad(item.id, -1));
      const cant = document.createElement('span'); cant.textContent = item.cantidad;
      const mas = document.createElement('button'); mas.textContent = '+';
      mas.setAttribute('aria-label', `Agregar una unidad de ${item.nombre}`);
      mas.addEventListener('click', () => cambiarCantidad(item.id, 1));
      control.append(menos, cant, mas);

      const quitar = document.createElement('button');
      quitar.className = 'btn-quitar'; quitar.setAttribute('aria-label', `Eliminar ${item.nombre}`);
      quitar.innerHTML = '<i class="fa-solid fa-trash"></i>';
      quitar.addEventListener('click', () => { guardarCarrito(leerCarrito().filter((i) => i.id !== item.id)); dibujarCarrito(); });

      fila.append(celda(producto), celda(formatoSoles(item.precio)), celda(control), celda(formatoSoles(item.precio * item.cantidad)), celda(quitar));
      filasCarrito.appendChild(fila);
    });

    const igv = subtotal * 0.18;
    document.getElementById('subtotal').textContent = formatoSoles(subtotal);
    document.getElementById('igv').textContent = formatoSoles(igv);
    document.getElementById('total').textContent = formatoSoles(subtotal + igv);
  }

  function cambiarCantidad(id, delta) {
    const carrito = leerCarrito();
    const item = carrito.find((i) => i.id === id);
    if (!item) return;
    item.cantidad = Math.min(20, item.cantidad + delta);
    guardarCarrito(carrito.filter((i) => i.cantidad > 0));
    dibujarCarrito();
  }

  document.getElementById('btnConfirmar').addEventListener('click', () => {
    const sesion = SC.sesion();
    if (!sesion) {
      mostrarToast('Inicia sesión para confirmar tu pedido');
      setTimeout(() => { window.location.href = 'login.html'; }, 1200);
      return;
    }
    const carrito = leerCarrito();

    const catalogo = SC.productos();
    const items = [];
    let subtotal = 0;
    carrito.forEach((c) => {
      const p = catalogo.find((x) => x.id === c.id && x.activo);
      if (p) { items.push({ nombre: p.nombre, cantidad: c.cantidad, precio: p.precio }); subtotal += p.precio * c.cantidad; }
    });
    if (items.length === 0) { mostrarToast('Los productos del carrito ya no están disponibles'); guardarCarrito([]); dibujarCarrito(); return; }

    const pedidos = SC.pedidos();
    const pedido = { id: SC.siguienteId(pedidos), usuarioId: sesion.id, cliente: `${sesion.nombre} ${sesion.apellido || ''}`.trim(),
      items, total: Math.round(subtotal * 118) / 100, estado: 'en_proceso', fecha: new Date().toISOString() };
    pedidos.push(pedido);
    SC.guardar(SC.K.pedidos, pedidos);
    guardarCarrito([]);
    dibujarCarrito();

    const caja = document.createElement('div');
    caja.className = 'modal-cuerpo'; caja.style.textAlign = 'center';
    caja.innerHTML = '<i class="fa-solid fa-circle-check" style="font-size:3rem;color:#1f7a43"></i><h2 id="modalTitulo">¡Pedido registrado!</h2>';
    const detalle = document.createElement('p');
    detalle.textContent = `Pedido N.º ${pedido.id} por un total de ${formatoSoles(pedido.total)}. ¡Gracias por tu compra!`;
    caja.appendChild(detalle);
    abrirModal('');
    modalContenido.appendChild(caja);
  });

  dibujarCarrito();
}

const formReserva = document.getElementById('formReserva');
if (formReserva) {
  const campoFecha = document.getElementById('fecha');
  const campoHora = document.getElementById('hora');
  const campoMesa = document.getElementById('mesa');
  const estadoMesa = document.getElementById('estadoMesa');
  campoFecha.min = SC.fechaHoy();
  const sesion = SC.sesion();
  if (sesion) document.getElementById('nombre').value = `${sesion.nombre} ${sesion.apellido || ''}`.trim();

  function mesasLibres() {
    const ocupadas = SC.reservas()
      .filter((r) => r.fecha === campoFecha.value && r.hora === campoHora.value && r.estado !== 'cancelada')
      .map((r) => r.mesa);
    return Array.from({ length: SC.TOTAL_MESAS }, (_, i) => i + 1).filter((m) => !ocupadas.includes(m));
  }

  function actualizarMesas() {
    if (!campoFecha.value || !campoHora.value) return;
    const libres = mesasLibres();
    campoMesa.replaceChildren(new Option('Selecciona una mesa', ''));
    libres.forEach((m) => campoMesa.appendChild(new Option(`Mesa ${m}`, m)));
    estadoMesa.style.color = libres.length ? '#1f7a43' : '#c1121f';
    estadoMesa.textContent = libres.length
      ? `Hay ${libres.length} mesa(s) disponible(s) en ese horario.`
      : 'No hay mesas disponibles. Elige otra hora.';
  }
  campoFecha.addEventListener('change', actualizarMesas);
  campoHora.addEventListener('change', actualizarMesas);

  formReserva.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (evento.defaultPrevented && formReserva.querySelector('.campo.invalido')) return;
    if (formReserva.querySelector('.campo.invalido')) return;

    const mesa = Number(campoMesa.value);
    if (campoFecha.value < SC.fechaHoy()) { avisoFormulario(formReserva, 'error', 'La fecha no puede ser anterior a hoy.'); return; }
    if (!mesasLibres().includes(mesa)) { avisoFormulario(formReserva, 'error', 'Esa mesa ya no está disponible. Elige otra.'); actualizarMesas(); return; }

    const reservas = SC.reservas();
    reservas.push({ id: SC.siguienteId(reservas), nombre: document.getElementById('nombre').value.trim(), fecha: campoFecha.value,
      hora: campoHora.value, personas: Number(document.getElementById('personas').value), mesa, estado: 'pendiente' });
    SC.guardar(SC.K.reservas, reservas);
    const [a, m, d] = campoFecha.value.split('-');
    avisoFormulario(formReserva, 'ok', `¡Reserva registrada! Mesa ${mesa} el ${d}/${m}/${a} a las ${campoHora.value}.`);
    formReserva.reset();
    formReserva.querySelectorAll('.campo').forEach((c) => c.classList.remove('valido', 'invalido'));
    campoMesa.replaceChildren(new Option('Selecciona una mesa', ''));
    estadoMesa.textContent = 'Elige fecha y hora para ver las mesas libres.';
    estadoMesa.style.color = '';
  });
}

const formContacto = document.getElementById('formContacto');
if (formContacto) {
  formContacto.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (formContacto.querySelector('.campo.invalido')) return;

    const nombres = document.getElementById('nombre').value.trim();
    const correo = document.getElementById('correo').value.trim().toLowerCase();
    const telefono = document.getElementById('telefono').value.trim();
    const clientes = SC.clientes();
    let cliente = clientes.find((c) => c.correo === correo);
    if (cliente) { cliente.nombres = nombres; cliente.telefono = telefono; }
    else { cliente = { id: SC.siguienteId(clientes), nombres, correo, telefono }; clientes.push(cliente); }
    SC.guardar(SC.K.clientes, clientes);

    const consultas = SC.consultas();
    consultas.push({ id: SC.siguienteId(consultas), clienteId: cliente.id, asunto: document.getElementById('asunto').value.trim(),
      mensaje: document.getElementById('mensaje').value.trim(), fecha: new Date().toISOString() });
    SC.guardar(SC.K.consultas, consultas);

    avisoFormulario(formContacto, 'ok', `¡Gracias, ${nombres}! Tu consulta fue enviada correctamente.`);
    formContacto.reset();
    formContacto.querySelectorAll('.campo').forEach((c) => c.classList.remove('valido', 'invalido'));
    const contador = document.getElementById('contadorMensaje');
    if (contador) contador.textContent = '0/500';
  });
}

const formRegistro = document.getElementById('formRegistro');
if (formRegistro) {
  formRegistro.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (formRegistro.querySelector('.campo.invalido')) return;

    const correo = document.getElementById('correo').value.trim().toLowerCase();
    const dni = document.getElementById('dni').value.trim();
    const usuarios = SC.usuarios();
    if (usuarios.some((u) => u.correo === correo || u.dni === dni)) {
      avisoFormulario(formRegistro, 'error', 'Ya existe una cuenta con ese correo o DNI.');
      return;
    }
    usuarios.push({ id: SC.siguienteId(usuarios), nombre: document.getElementById('nombre').value.trim(),
      apellido: document.getElementById('apellido').value.trim(), dni, correo,
      hash: SC.sha256(document.getElementById('password').value), rol: 'cliente' });
    SC.guardar(SC.K.usuarios, usuarios);
    SC.flash('¡Cuenta creada! Ahora puedes iniciar sesión.');
    window.location.href = 'login.html';
  });
}

const formLogin = document.getElementById('formLogin');
if (formLogin) {
  formLogin.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (formLogin.querySelector('.campo.invalido')) return;

    const correo = document.getElementById('correo').value.trim().toLowerCase();
    const hash = SC.sha256(document.getElementById('password').value);
    const usuario = SC.usuarios().find((u) => u.correo === correo && u.hash === hash);
    if (!usuario) { avisoFormulario(formLogin, 'error', 'Correo o contraseña incorrectos.'); return; }

    SC.guardar(SC.K.sesion, { id: usuario.id, nombre: usuario.nombre, apellido: usuario.apellido, correo: usuario.correo, rol: usuario.rol });
    SC.flash(`¡Bienvenido, ${usuario.nombre}!`);
    window.location.href = usuario.rol === 'admin' ? 'admin.html' : 'menu.html';
  });
}
