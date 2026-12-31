import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../',import.meta.url));
async function module(page,name,file){
  const code=await fs.readFile(path.join(root,'skills',name,'assets',file),'utf8');
  await page.evaluate(async(source)=>{
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    try { window.recipe=await import(url); } finally { URL.revokeObjectURL(url); }
  },code);
}
async function fixture(page,html){
  await page.setContent('<html lang="en"><head><title>Skill fixture</title></head><body><main>'+html+'</main></body></html>');
}
async function script(page,p){await page.addScriptTag({path:path.join(root,'node_modules',p)});}
for(const [skill,file] of [['motionforge-ui-ux','editorial.html'],['motionforge-responsive-design','fluid-grid.html'],['motionforge-design-systems','tokens.html']]){
  test(skill+' static recipe layout and accessibility',async({page})=>{
    await page.setViewportSize({width:360,height:800});
    await page.setContent(await fs.readFile(path.join(root,'skills',skill,'assets',file),'utf8'));
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(361);
    const audit=await new AxeBuilder({page}).analyze();
    expect(audit.violations).toEqual([]);
    await page.setViewportSize({width:1440,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1441);
  });
}
test('architecture recipe resolves success and aborts stale work',async({page})=>{
  await fixture(page,'<section id="root"></section>');
  await module(page,'motionforge-frontend-architecture','async-list.mjs');
  await page.evaluate(()=>{
    window.requests=[];
    window.stop=recipe.mountAsyncList(document.querySelector('#root'),({signal})=>new Promise(resolve=>window.requests.push({signal,resolve})));
  });
  await expect(page.getByRole('status')).toHaveText('Loading…');
  await page.getByRole('button',{name:'Reload'}).click();
  expect(await page.evaluate(()=>requests[0].signal.aborted)).toBe(true);
  await page.evaluate(()=>requests[1].resolve(['One','Two']));
  await expect(page.getByRole('status')).toHaveText('Loaded 2 items.');
  await page.evaluate(()=>requests[0].resolve(['Stale']));
  await expect(page.getByRole('listitem')).toHaveText(['One','Two']);
  await page.evaluate(()=>stop());
  await expect(page.getByRole('listitem')).toHaveCount(0);
});
test('GSAP entrance recipe respects reduced motion and reverts owned styles',async({page})=>{
  await fixture(page,'<section id="root"><h2 data-entrance>Animated heading</h2></section>');
  await script(page,'gsap/dist/gsap.min.js');
  await module(page,'motionforge-gsap','entrance.mjs');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>window.stop=recipe.mountEntrance(document.querySelector('#root'),window.gsap));
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.getByRole('heading')).toBeVisible();
  await page.evaluate(()=>stop());
  expect(await page.locator('h2').evaluate(el=>el.style.opacity)).toBe('');
});
test('ScrollTrigger recipe removes only owned triggers',async({page})=>{
  await fixture(page,'<article data-chapter style="height:1600px"><div data-progress-line aria-hidden="true" style="height:4px;background:black"></div><h2>Chapter</h2></article>');
  await script(page,'gsap/dist/gsap.min.js');
  await script(page,'gsap/dist/ScrollTrigger.min.js');
  await module(page,'motionforge-scrolltrigger','chapter-progress.mjs');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>window.stop=recipe.mountChapterProgress(document.querySelector('main'),gsap,ScrollTrigger));
  expect(await page.evaluate(()=>ScrollTrigger.getAll().length)).toBe(1);
  await page.evaluate(()=>stop());
  expect(await page.evaluate(()=>ScrollTrigger.getAll().length)).toBe(0);
});
test('Lenis recipe mounts and cleans up its instance with preference changes',async({page})=>{
  await fixture(page,'<div style="height:1600px">Tall content</div>');
  await script(page,'lenis/dist/lenis.min.js');
  await module(page,'motionforge-lenis','smooth-scroll.mjs');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>window.stop=recipe.mountSmoothScroll({Lenis}));
  await expect(page.locator('html')).toHaveClass(/lenis/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  await page.evaluate(()=>stop());
});
test('typography recipe does not alter text, and cleans animation on disposal',async({page})=>{
  await fixture(page,'<h1>গল্প · typography</h1>');
  await module(page,'motionforge-typography','heading-reveal.mjs');
  await page.evaluate(()=>window.stop=recipe.animateHeading(document.querySelector('h1')));
  await expect(page.getByRole('heading')).toHaveText('গল্প · typography');
  await page.evaluate(()=>stop());
  expect(await page.locator('h1').evaluate(el=>el.getAnimations().length)).toBe(0);
});
test('page transitions update content and focus on reduced-motion path',async({page})=>{
  await fixture(page,'<h1 tabindex="-1">Before</h1>');
  await page.emulateMedia({reducedMotion:'reduce'});
  await module(page,'motionforge-page-transitions','view-transition.mjs');
  await page.evaluate(()=>recipe.updateView(()=>document.querySelector('h1').textContent='After',()=>document.querySelector('h1')));
  await expect(page.getByRole('heading')).toHaveText('After');
  await expect(page.getByRole('heading')).toBeFocused();
});
test('micro interaction changes real toggle state, keyboard and cleanup',async({page})=>{
  await fixture(page,'<button type="button">Favorite</button>');
  await module(page,'motionforge-micro-interactions','toggle-feedback.mjs');
  await page.evaluate(()=>window.stop=recipe.mountToggle(document.querySelector('button')));
  const button=page.getByRole('button',{name:'Favorite'});
  await button.focus();
  await page.keyboard.press('Space');
  await expect(button).toHaveAttribute('aria-pressed','true');
  await page.evaluate(()=>stop());
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed','true');
});
test('dialog recipe supplies native modal keyboard and focus restoration',async({page})=>{
  await fixture(page,'<button id="open">Details</button><dialog aria-labelledby="detail-title"><h2 id="detail-title">Details</h2><p>Content</p><button data-close autofocus>Close</button></dialog>');
  await module(page,'motionforge-interactive-components','dialog.mjs');
  await page.evaluate(()=>window.stop=recipe.mountDialog(document.querySelector('dialog'),document.querySelector('#open')));
  await page.getByRole('button',{name:'Details'}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByRole('button',{name:'Details'})).toBeFocused();
  await page.evaluate(()=>stop());
});
test('accessibility recipe errors and valid submission',async({page})=>{
  await fixture(page,'<form><label for="email">Email</label><input id="email" type="email" required><p id="email-error" data-error role="status"></p><button>Continue</button></form>');
  await module(page,'motionforge-accessibility','form-validation.mjs');
  await page.evaluate(()=>window.stop=recipe.mountEmailForm(document.querySelector('form'),async value=>window.submitted=value));
  await page.getByRole('button').click();
  await expect(page.getByRole('textbox')).toHaveAttribute('aria-invalid','true');
  await expect(page.getByRole('textbox')).toBeFocused();
  await page.getByRole('textbox').fill('tester@example.com');
  await page.getByRole('button').click();
  expect(await page.evaluate(()=>window.submitted)).toBe('tester@example.com');
  await page.evaluate(()=>stop());
});
test('performance observer returns disposable real observer',async({page})=>{
  await fixture(page,'<h1>Performance fixture</h1>');
  await module(page,'motionforge-performance','observe-performance.mjs');
  await page.evaluate(()=>{window.entries=[];window.stop=recipe.observePerformance(entry=>entries.push(entry));});
  await page.evaluate(()=>new Promise(resolve=>setTimeout(()=>{const started=performance.now();while(performance.now()-started<90){}resolve();},10)));
  const supportsLongTask=await page.evaluate(()=>PerformanceObserver.supportedEntryTypes.includes('longtask'));
  if (supportsLongTask) await expect.poll(()=>page.evaluate(()=>entries.some(x=>x.type==='longtask'))).toBe(true);
  else expect(await page.evaluate(()=>typeof stop)).toBe('function');
  await page.evaluate(()=>stop());
});
test('starter motion recipe integrates GSAP and cleans owned context',async({page})=>{
  await fixture(page,'<h1 data-mf-reveal>Original starter</h1>');
  await script(page,'gsap/dist/gsap.min.js');
  await module(page,'frontend-motion','mount-motion.mjs');
  await page.evaluate(()=>window.stop=recipe.mountMotion({root:document.querySelector('main'),gsap,reduced:false}));
  await page.evaluate(()=>stop());
  await expect(page.getByRole('heading')).toHaveText('Original starter');
  expect(await page.locator('h1').evaluate(el=>el.style.opacity)).toBe('');
});
