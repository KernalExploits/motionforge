export function mountEntrance(root, gsap) {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const elements = Array.from(root.querySelectorAll('[data-entrance]'));
    gsap.from(elements, { y: 18, opacity: 0, duration: .55, stagger: .07, ease: 'power2.out', clearProps: 'transform,opacity' });
  }, root);
  return () => media.revert();
}
