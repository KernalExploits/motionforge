export function mountVantaBackground(layer, VANTA_EFFECT, THREE) {
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  let instance = null;
  let visible = false, disposed = false;
  function stop() { instance?.destroy(); instance = null; }
  function sync() {
    if (disposed || preferences.matches || document.hidden || !visible) { stop(); return; }
    if (instance) return;
    try {
      instance = VANTA_EFFECT({ el: layer, THREE, mouseControls: false, touchControls: false, gyroControls: false, scale: 1.5, scaleMobile: 2 });
    } catch { stop(); layer.querySelectorAll('canvas').forEach(canvas => canvas.remove()); }
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(layer);
  preferences.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  return () => {
    disposed = true; observer.disconnect(); stop();
    preferences.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}
