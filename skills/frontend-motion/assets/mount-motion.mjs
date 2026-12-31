/** Mount scoped GSAP reveal effects and optional Lenis. The caller owns the root.
 * Existing Lenis instances are borrowed, not destroyed; only one loop per controller.
 * @param {Object} options
 * @returns {() => void} Idempotent cleanup, suitable for React effects.
 */
export function mountMotion({root, gsap, ScrollTrigger, Lenis, lenis: existingLenis, reduced, reveal = {}} = {}) {
  if (!root || !gsap) throw new TypeError('root and gsap are required');
  const media = reduced === undefined ? globalThis.matchMedia?.('(prefers-reduced-motion: reduce)') : null;
  let disposeActive = () => {};
  let stopped = false;
  function start() {
    disposeActive();
    disposeActive = () => {};
    if (stopped || (reduced ?? media?.matches ?? false)) return;
    let ctx, smooth, owns = false, tick, update, registeredTick = false;
    const cleanup = () => {
      try {
        if (registeredTick) gsap.ticker.remove(tick);
        if (smooth && update) smooth.off('scroll', update);
      } finally {
        try { if (owns) smooth?.destroy(); } finally { ctx?.revert(); }
      }
    };
    try {
      if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        for (const el of root.querySelectorAll('[data-mf-reveal]')) {
          gsap.from(el, {
            opacity: 0, y: 24, duration: 0.65, ease: 'power2.out', ...reveal,
            ...(ScrollTrigger ? {scrollTrigger: {trigger: el, start: 'top 90%', once: true}} : {})
          });
        }
      }, root);
      // A borrowed Lenis controller already has its own timing loop.
      smooth = existingLenis ?? (Lenis ? new Lenis({autoRaf: false}) : null);
      owns = Boolean(smooth && !existingLenis);
      if (smooth) {
        update = () => ScrollTrigger?.update();
        smooth.on('scroll', update);
        if (owns) {
          tick = t => smooth.raf(t * 1000);
          gsap.ticker.add(tick);
          registeredTick = true;
        }
      }
      disposeActive = cleanup;
    } catch (error) {
      cleanup();
      throw error;
    }
  }
  start();
  media?.addEventListener?.('change', start);
  return () => {
    if (stopped) return;
    stopped = true;
    media?.removeEventListener?.('change', start);
    disposeActive();
  };
}
