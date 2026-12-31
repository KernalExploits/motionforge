export function mountChapterProgress(root, gsap, ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    for (const article of root.querySelectorAll('[data-chapter]')) {
      const line = article.querySelector('[data-progress-line]');
      if (!line) continue;
      gsap.fromTo(line, { scaleX: 0 }, {
        scaleX: 1, ease: 'none', transformOrigin: 'left',
        scrollTrigger: { trigger: article, start: 'top 85%', end: 'bottom 15%', scrub: true, invalidateOnRefresh: true }
      });
    }
  }, root);
  let active = true;
  document.fonts?.ready.then(() => { if (active) ScrollTrigger.refresh(); });
  return () => { active = false; media.revert(); };
}
