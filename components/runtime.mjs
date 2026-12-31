/** Shared lifecycle for vanilla components. No browser globals at import time. */
let sequence = 0;
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
export const stringList = (value, fallback) => Array.isArray(value) && value.length ? value.map(String) : fallback;
export const safeHref = value => {
  const text = String(value ?? '#');
  const trimmed=text.trim();
  if(!trimmed || /^[\\/]{2}/.test(trimmed) || /[\x00-\x1f]/.test(trimmed))return '#';
  try {const parsed=new URL(trimmed,'https://motionforge.invalid/');return ['https:','http:'].includes(parsed.protocol)?escapeHtml(trimmed):'#';} catch { return '#'; }
};
export const button = (label, attrs = '') => `<button type="button" class="mf-btn" ${attrs}>${escapeHtml(label)}</button>`;
export const arrow = '>';
export const optionalImage = (src, alt='') => { const url=safeHref(src); return src && !url.startsWith('#') ? `<img src="${url}" alt="${escapeHtml(alt)}" width="640" height="360" loading="lazy" decoding="async">` : ''; };
export const itemText = (value, fallback) => escapeHtml(value ?? fallback);
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export function scope(root, id, options) {
  const win = root.ownerDocument.defaultView;
  const doc = root.ownerDocument;
  const element = doc.createElement('div');
  element.className = `mf-component mf-${id}`;
  element.dataset.component = id;
  root.append(element);
  const uid = `mf-${++sequence}`;
  const abort = new win.AbortController();
  const cleanups = [];
  const timers = new Set();
  const frames = new Set();
  const animations = new Set();
  const media = win.matchMedia?.('(prefers-reduced-motion: reduce)');
  let alive = true;
  const reduced = () => Boolean(media?.matches || element.closest('[data-motion="reduce"]'));
  function listen(target, event, handler, settings = {}) {
    target.addEventListener(event, handler, {...settings, signal: abort.signal});
  }
  function animate(target, points, settings = {}) {
    if (!alive || reduced() || !target?.animate) return null;
    const animation = target.animate(points, {duration: 280, easing: 'cubic-bezier(.2,.7,.25,1)', ...settings});
    animations.add(animation);
    animation.finished.catch(() => {}).finally(() => animations.delete(animation));
    return animation;
  }
  function timeout(handler, delay) {
    const timer = win.setTimeout(() => { timers.delete(timer); if (alive) handler(); }, delay);
    timers.add(timer);
    return timer;
  }
  function clear(timer) { win.clearTimeout(timer); timers.delete(timer); }
  function frame(handler) {
    const frame = win.requestAnimationFrame(time => { frames.delete(frame); if (alive) handler(time); });
    frames.add(frame);
    return frame;
  }
  function cancelFrame(handle) { win.cancelAnimationFrame(handle); frames.delete(handle); }
  function observer(target, handler, config) {
    if (!win.IntersectionObserver) { handler([{isIntersecting: true, target}]); return; }
    const observer = new win.IntersectionObserver(handler, config);
    observer.observe(target);
    cleanups.push(() => observer.disconnect());
  }
  if (media) {
    listen(media, 'change', () => {
      if (reduced()) {
        for (const animation of animations) animation.cancel();
        animations.clear();
      }
    });
  }
  function emit(action, detail = {}) {
    if (!alive) return;
    const payload = {action, component: id, ...detail};
    options.onAction?.(payload);
    element.dispatchEvent(new win.CustomEvent('motionforge:action', {detail: payload, bubbles: true}));
  }
  const destroy = () => {
    if (!alive) return;
    alive = false;
    abort.abort();
    for (const timer of timers) win.clearTimeout(timer);
    for (const handle of frames) win.cancelAnimationFrame(handle);
    for (const animation of animations) animation.cancel();
    for (const fn of cleanups.reverse()) fn();
    timers.clear(); frames.clear(); animations.clear();
    element.remove();
  };
  destroy.element = element;
  const ctx = {element, uid, win, doc, options, reduced, media, listen, animate, timeout, clear, frame, cancelFrame, observer, emit, cleanups, destroy,
    set(html) { element.innerHTML = html; },
    q(selector) { return element.querySelector(selector); },
    all(selector) { return [...element.querySelectorAll(selector)]; },
  };
  return ctx;
}
export function onClick(ctx, selector, handler) {
  for (const node of ctx.all(selector)) ctx.listen(node, 'click', event => handler(event, node));
}
export function entrance(ctx, node = ctx.element) {
  return ctx.animate(node, [{opacity:.25,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}], {duration:350});
}
export function wireActions(ctx) {
  onClick(ctx, '[data-action]', (_event, node) => ctx.emit(node.dataset.action, {value: node.dataset.value ?? node.textContent.trim()}));
}
export function scrollPercent(node) {
  return clamp(node.scrollTop / Math.max(1, node.scrollHeight - node.clientHeight), 0, 1);
}
export function observeScroll(ctx, node, fn) {
  let pending = false;
  const run = () => { pending = false; fn(scrollPercent(node)); };
  ctx.listen(node, 'scroll', () => { if (!pending) { pending = true; ctx.frame(run); } }, {passive:true});
  run();
}
export function setPressed(nodes, active) {
  nodes.forEach((node, index) => node.setAttribute('aria-pressed', String(index === active)));
}
