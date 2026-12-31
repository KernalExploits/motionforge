export function mountSmoothScroll({ Lenis, gsap, ScrollTrigger }) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let cleanup = () => {};
  function synchronize() {
    cleanup();
    cleanup = () => {};
    if (motion.matches) return;
    const lenis = new Lenis({ autoRaf: false, anchors: true, syncTouch: false });
    const update = () => ScrollTrigger?.update();
    lenis.on('scroll', update);
    let raf = 0;
    const tick = seconds => lenis.raf(seconds * 1000);
    const loop = ms => { lenis.raf(ms); raf = requestAnimationFrame(loop); };
    if (gsap) gsap.ticker.add(tick);
    else raf = requestAnimationFrame(loop);
    cleanup = () => {
      if (gsap) gsap.ticker.remove(tick);
      else cancelAnimationFrame(raf);
      lenis.off('scroll', update);
      lenis.destroy();
    };
  }
  synchronize();
  motion.addEventListener('change', synchronize);
  return () => { motion.removeEventListener('change', synchronize); cleanup(); };
}
