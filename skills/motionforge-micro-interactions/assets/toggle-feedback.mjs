export function mountToggle(button, { onChange = () => {} } = {}) {
  let animation;
  const click = () => {
    const next = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(next));
    onChange(next);
    animation?.cancel();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && button.animate)
      animation = button.animate([{ transform:'scale(.97)' },{ transform:'scale(1)' }], {duration: 180});
  };
  if (!button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', click);
  return () => { button.removeEventListener('click', click); animation?.cancel(); };
}
