function mostrarToast(texto) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = texto;
  t.classList.add('visible');
  clearTimeout(mostrarToast._t);
  mostrarToast._t = setTimeout(() => t.classList.remove('visible'), 3200);
}
try {
  const f = sessionStorage.getItem('sc_flash');
  if (f) { sessionStorage.removeItem('sc_flash'); mostrarToast(f); }
} catch (e) {}
