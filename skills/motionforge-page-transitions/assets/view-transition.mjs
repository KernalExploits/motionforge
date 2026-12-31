export async function updateView(update, focusTarget) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof document.startViewTransition !== 'function') {
    await update();
  } else {
    const transition = document.startViewTransition(update);
    await transition.updateCallbackDone;
  }
  const element = typeof focusTarget === 'function' ? focusTarget() : focusTarget;
  element?.focus({ preventScroll: true });
}
