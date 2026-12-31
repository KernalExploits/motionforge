import {test,expect} from '@playwright/test';
import {build} from 'esbuild';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {MotionForgeComponent} from '../components/react.mjs';

let script;
test.beforeAll(async()=>{
  const result=await build({stdin:{contents:`
    import React,{createElement,StrictMode} from 'react';
    import {hydrateRoot} from 'react-dom/client';
    import {MotionForgeComponent} from './components/react.mjs';
    import gsap from 'gsap';
    import {ScrollTrigger} from 'gsap/ScrollTrigger';
    import Lenis from 'lenis';
    import {mountMotion} from './src/index.js';
    window.fixture={
      hydrate(){this.root=hydrateRoot(document.querySelector('#react-container'),createElement(StrictMode,null,createElement(MotionForgeComponent,{id:'toggle-switch',className:'host'})))},
      unmount(){this.root.unmount()},
      start(reduced=false){this.stop=mountMotion({root:document.querySelector('#motion-root'),gsap,ScrollTrigger,Lenis,reduced});},
      dispose(){this.stop();},
      triggerCount(){return ScrollTrigger.getAll().length},
    };`,resolveDir:process.cwd(),sourcefile:'runtime-fixture.js'},bundle:true,write:false,platform:'browser',format:'iife',define:{'process.env.NODE_ENV':'"development"'},logLevel:'silent'});
  script=result.outputFiles[0].text;
});

test('React client wrapper hydrates SSR host and unmounts cleanly',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const ssr=renderToString(createElement(MotionForgeComponent,{id:'toggle-switch',className:'host'}));
  expect(ssr).toMatch(/class="host"/);
  await page.setContent(`<main id="react-container">${ssr}</main>`);
  await page.addScriptTag({content:script});
  await page.evaluate(()=>window.fixture.hydrate());
  await expect(page.locator('.host .mf-component[data-component="toggle-switch"]')).toHaveCount(1);
  const control=page.locator('.host [role="switch"]');
  const initial=await control.isChecked();
  await control.click();
  if(initial)await expect(control).not.toBeChecked();else await expect(control).toBeChecked();
  await page.evaluate(()=>window.fixture.unmount());
  await expect(page.locator('#react-container .mf-component')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('real GSAP/ScrollTrigger/Lenis mount and disposal',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setContent('<main id="motion-root" style="min-height:2200px"><p data-mf-reveal>First</p><p data-mf-reveal style="margin-top:1000px">Second</p></main>');
  await page.addScriptTag({content:script});
  await page.evaluate(()=>window.fixture.start());
  expect(await page.evaluate(()=>window.fixture.triggerCount())).toBe(2);
  await page.evaluate(()=>window.fixture.dispose());
  expect(await page.evaluate(()=>window.fixture.triggerCount())).toBe(0);
  expect(await page.locator('[data-mf-reveal]').first().evaluate(el=>el.style.opacity)).toBe('');
  await page.evaluate(()=>window.fixture.start(true));
  expect(await page.evaluate(()=>window.fixture.triggerCount())).toBe(0);
  await page.evaluate(()=>window.fixture.dispose());
  expect(errors).toEqual([]);
});
