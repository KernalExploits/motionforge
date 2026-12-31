/** Create a scoped animation lifecycle using injected GSAP and optional Lenis. */
export function mountMotion({root, gsap, ScrollTrigger, Lenis, reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false}) {
  if (!root || !gsap) throw new TypeError('root and gsap are required');
  if (reduced) return () => {};
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const ctx = gsap.context(() => {
    for (const el of root.querySelectorAll('[data-mf-reveal]')) {
      gsap.from(el, {opacity:0,y:24,duration:0.65,ease:'power2.out',...(ScrollTrigger ? {scrollTrigger:{trigger:el,start:'top 90%',once:true}} : {})});
    }
  },root);
  const lenis = Lenis ? new Lenis({autoRaf:false}) : null;
  const tick = t => lenis?.raf(t*1000);
  const update = () => ScrollTrigger?.update();
  if(lenis){lenis.on('scroll',update);gsap.ticker.add(tick);}
  let disposed=false;
  return () => {if(disposed)return;disposed=true;if(lenis){gsap.ticker.remove(tick);lenis.off('scroll',update);lenis.destroy();}ctx.revert();};
}
