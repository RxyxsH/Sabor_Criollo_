'use strict';

const REGLAS = {
  requerido: (v) => v.trim() !== '' || 'Este campo es obligatorio.',
  correo: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Ingresa un correo válido.',
  dni: (v) => /^\d{8}$/.test(v) || 'El DNI debe tener 8 dígitos.',
  telefono: (v) => /^9\d{8}$/.test(v) || 'Ingresa un celular peruano de 9 dígitos (empieza en 9).',
  password: (v) => (v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)) || 'Mínimo 8 caracteres, con letras y números.',
  solotexto: (v) => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'.-]+$/.test(v) || 'Solo se permiten letras.',
};

function evaluarCampo(campo) {
  const reglas = (campo.dataset.regla || '').split('|').filter(Boolean);
  const valor = campo.value;
  let mensaje = '';

  for (const regla of reglas) {
    if (regla === 'requerido' || valor.trim() !== '') {
      let resultado = true;
      if (regla.startsWith('min:')) {
        resultado = valor.trim().length >= Number(regla.slice(4)) || `Mínimo ${regla.slice(4)} caracteres.`;
      } else if (regla.startsWith('max:')) {
        resultado = valor.trim().length <= Number(regla.slice(4)) || `Máximo ${regla.slice(4)} caracteres.`;
      } else if (regla.startsWith('igual:')) {
        const otro = document.getElementById(regla.slice(6));
        resultado = (otro && otro.value === valor) || 'Las contraseñas no coinciden.';
      } else if (REGLAS[regla]) {
        resultado = REGLAS[regla](valor);
      }
      if (resultado !== true) { mensaje = resultado; break; }
    }
  }

  const contenedor = campo.closest('.campo');
  let aviso = contenedor.querySelector('.error-campo');
  if (!aviso) {
    aviso = document.createElement('div');
    aviso.className = 'error-campo';
    aviso.setAttribute('role', 'alert');
    contenedor.appendChild(aviso);
  }
  aviso.textContent = mensaje;
  contenedor.classList.toggle('invalido', mensaje !== '');
  contenedor.classList.toggle('valido', mensaje === '' && valor.trim() !== '');
  campo.setAttribute('aria-invalid', mensaje !== '' ? 'true' : 'false');
  return mensaje === '';
}

document.querySelectorAll('form[data-validar]').forEach((formulario) => {
  const campos = formulario.querySelectorAll('[data-regla]');

  campos.forEach((campo) => {
    campo.addEventListener('blur', () => evaluarCampo(campo));
    campo.addEventListener('input', () => {
      if (campo.closest('.campo').classList.contains('invalido')) evaluarCampo(campo);
    });
  });

  formulario.addEventListener('submit', (evento) => {
    let todoValido = true;
    campos.forEach((campo) => { if (!evaluarCampo(campo)) todoValido = false; });
    if (!todoValido) {
      evento.preventDefault();
      const primero = formulario.querySelector('.campo.invalido input, .campo.invalido select, .campo.invalido textarea');
      if (primero) primero.focus();
      if (typeof mostrarToast === 'function') mostrarToast('Revisa los campos marcados en rojo');
    }
  });
});

const mensaje = document.getElementById('mensaje');
const contador = document.getElementById('contadorMensaje');
if (mensaje && contador) {
  mensaje.addEventListener('input', () => { contador.textContent = `${mensaje.value.length}/500`; });
}
