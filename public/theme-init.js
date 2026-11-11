// Fija el tema antes del primer pintado para evitar el parpadeo oscuro/claro.
(function () {
  var theme;
  try {
    theme = localStorage.getItem('paises-theme');
  } catch (e) {}
  if (theme !== 'dark' && theme !== 'light') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  document.documentElement.setAttribute('data-bs-theme', theme);
})();
