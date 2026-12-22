// Loaded in <head> before the page draws, so the saved theme never flashes.
(() => {
  const apply = theme => {
    document.documentElement.dataset.theme = theme;
    window.chrome?.webview?.postMessage('theme:' + theme); // lets the app colour its title bar
  };
  window.isDarkTheme = () => document.documentElement.dataset.theme === 'dark';
  window.setDarkTheme = on => {
    const theme = on ? 'dark' : 'light';
    try { localStorage.setItem('theme', theme); } catch {}
    apply(theme);
  };
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch {}
  apply(saved === 'dark' ? 'dark' : 'light');
})();
