export function animateHeading(heading) {
  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  let animation;
  function run() {
    animation?.cancel();
    animation = undefined;
    if (!pref.matches && heading.animate) {
      animation = heading.animate([
        { transform: 'translateY(12px)', opacity: .45 },
        { transform: 'translateY(0)', opacity: 1 }
      ], { duration: 420, easing: 'cubic-bezier(.2,.65,.2,1)' });
    }
  }
  pref.addEventListener('change', run);
  run();
  return () => { pref.removeEventListener('change', run); animation?.cancel(); };
}
