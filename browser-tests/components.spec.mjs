import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {catalog} from '../components/index.mjs';

const host = page=>page.locator('#component-preview');
async function choose(page,id){
  await page.locator(`#component-list [data-id="${id}"]`).click();
  await expect(host(page).locator(`[data-component="${id}"]`)).toBeVisible();
  return host(page).locator(`[data-component="${id}"]`);
}
test('catalog search, filtering, shareable preview, framework snippets, reset and reduced motion',async({page})=>{
  await page.goto('/?component=filter-cards');
  await expect(page.locator('#preview-name')).toHaveText('Filterable cards');
  await expect(page.locator('#component-list button')).toHaveCount(catalog.length);
  await page.getByLabel('Search component names').fill('magnetic');
  await expect(page.locator('#component-list button')).toHaveCount(1);
  await choose(page,'magnetic-button');
  await expect(page).toHaveURL(/component=magnetic-button/);
  await page.getByLabel('Search component names').clear();
  await page.getByLabel('Category',{exact:true}).selectOption('Typography');
  await expect(page.locator('#component-list button')).toHaveCount(6);
  await page.getByRole('button',{name:'React / Next',exact:true}).click();
  await expect(page.locator('#snippet')).toContainText('MotionForgeComponent');
  await page.getByRole('button',{name:'Vanilla',exact:true}).click();
  await expect(page.locator('#snippet')).toContainText('mountComponent');
  await page.getByRole('button',{name:'Reduce motion: off'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion','reduce');
  await page.getByRole('button',{name:'Reset preview'}).click();
  await expect(host(page).locator('[data-component]')).toHaveCount(1);
  await page.getByRole('button',{name:'Reduce motion: on'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion','normal');
});

for(const variant of [
  {name:'desktop',width:1440,height:900,reducedMotion:'no-preference'},
  {name:'mobile',width:390,height:844,reducedMotion:'no-preference'},
  {name:'mobile reduced motion',width:390,height:844,reducedMotion:'reduce'},
]){
  test(`all ${catalog.length} components mount, fit and clean up at ${variant.name}`,async({page})=>{
    await page.setViewportSize({width:variant.width,height:variant.height});
    await page.emulateMedia({reducedMotion:variant.reducedMotion});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('/');
    await expect(page.locator('#preview-name')).toHaveText(catalog[0].name);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
    expect(overflow,'documentation horizontal overflow').toBe(false);
    const result=await page.evaluate(async({reduced})=>{
      const {mountComponent,catalog}=await import('/components/index.mjs');
      const errors=[];
      const root=document.createElement('div');root.style.cssText='width:min(100%, 660px); padding:0; margin-inline:auto;';
      document.body.append(root);
      for(const meta of catalog){
        let dispose;
        try{
          let count=0;
          dispose=mountComponent(meta.id,root,{onAction(){count++;}});
          const component=root.firstElementChild;
          const rect=component.getBoundingClientRect();
          if(rect.width<1||rect.height<1)errors.push(meta.id+': not visible');
          if(component.scrollWidth>component.clientWidth+3)errors.push(meta.id+': horizontal overflow '+component.scrollWidth+'/'+component.clientWidth);
          if(reduced&&component.getAnimations({subtree:true}).some(a=>a.playState==='running'))errors.push(meta.id+': animation running under reduced motion');
          const button=component.querySelector('button');
          if(button&&!button.disabled)button.click();
          if(reduced&&component.getAnimations({subtree:true}).some(a=>a.playState==='running'))errors.push(meta.id+': click started motion under reduced motion');
          dispose();
          dispose();
          const previous=count;
          if(button)button.dispatchEvent(new MouseEvent('click',{bubbles:true}));
          if(count!==previous)errors.push(meta.id+': callback retained after disposal');
          if(root.children.length)errors.push(meta.id+': wrapper retained after disposal');
        }catch(error){errors.push(meta.id+': '+error.message);dispose?.();root.replaceChildren();}
      }
      root.remove();return errors;
    },{reduced:variant.reducedMotion==='reduce'});
    expect(result).toEqual([]);
    expect(errors).toEqual([]);
  });
}
test('semantic navigation, modal and command interactions',async({page})=>{
  await page.goto('/');
  let c=await choose(page,'animated-nav');
  await c.getByRole('button',{name:'Work'}).click();
  await expect(c.getByRole('button',{name:'Work'})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#last-action')).toContainText('navigate');
  c=await choose(page,'disclosure-menu');await c.getByRole('button',{name:'Menu'}).click();
  await expect(c.getByRole('navigation')).toBeVisible();await page.keyboard.press('Escape');
  await expect(c.getByRole('button',{name:'Menu'})).toHaveAttribute('aria-expanded','false');
  c=await choose(page,'command-palette');await c.getByRole('button',{name:'Search commands'}).click();
  await c.getByRole('searchbox').fill('Export');
  await expect(c.getByRole('button',{name:'Export motion'})).toBeVisible();
  await c.getByRole('searchbox').press('ArrowDown');
  await expect(c.getByRole('button',{name:'Export motion'})).toBeFocused();
  await page.keyboard.press('Enter');await expect(c.locator('dialog')).not.toBeVisible();
  await expect(page.locator('#last-action')).toContainText('Export motion');
  for(const id of ['modal-dialog','side-drawer']){
    c=await choose(page,id);const opener=c.locator('[data-open]');
    await opener.click();await expect(c.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');await expect(c.getByRole('dialog')).not.toBeVisible();
    await expect(opener).toBeFocused();
    await opener.click();await c.getByRole('button',{name:'Confirm'}).click();
    await expect(page.locator('#last-action')).toContainText('confirm');
  }
  c=await choose(page,'tabs');const first=c.getByRole('tab',{name:'Overview'});
  await first.focus();await first.press('ArrowRight');
  await expect(c.getByRole('tab',{name:'Details'})).toHaveAttribute('aria-selected','true');
  await expect(c.getByRole('tabpanel')).toContainText('Details');
  await page.keyboard.press('End');await expect(c.getByRole('tab',{name:'Activity'})).toBeFocused();
  c=await choose(page,'accordion');await c.getByText('What about motion?').click();
  await expect(c.locator('details').nth(1)).toHaveAttribute('open','');
});
test('cards, typography, controls and scrolling change real state',async({page})=>{
  await page.goto('/');
  let c=await choose(page,'product-hero');await c.getByRole('button',{name:'Focus'}).click();await expect(c.locator('[data-current]')).toHaveText('Focus');
  c=await choose(page,'filter-cards');await c.getByRole('button',{name:'Type',exact:true}).click();await expect(c.getByRole('status')).toHaveText('1 projects');await expect(c.locator('[data-entry]:visible')).toHaveCount(1);
  c=await choose(page,'comparison-card');await c.getByRole('button',{name:'Annual'}).click();await expect(c.locator('.mf-price')).toContainText('$19');
  c=await choose(page,'before-after');await c.getByRole('slider').fill('72');await expect(c.locator('output')).toHaveText('72%');
  c=await choose(page,'text-cycle');await c.getByRole('button',{name:'Next word'}).click();await expect(c.getByRole('status')).toHaveText('Rhythm');
  c=await choose(page,'tracking-lab');await c.getByRole('slider').fill('8');await expect(c.locator('output')).toHaveText('8px');
  c=await choose(page,'segmented-control');await c.getByText('Grid',{exact:true}).click();await expect(c.getByRole('radio',{name:'Grid'})).toBeChecked();
  c=await choose(page,'toggle-switch');await c.getByRole('switch').check({force:true});await expect(c.getByRole('status')).toHaveText('Setting is on');
  c=await choose(page,'tooltip');await c.getByRole('button').focus();await expect(c.getByRole('tooltip')).toBeVisible();await page.keyboard.press('Escape');await expect(c.getByRole('tooltip')).not.toBeVisible();
  c=await choose(page,'toast-stack');for(let i=0;i<4;i++)await c.getByRole('button',{name:'Show notification'}).click();await expect(c.locator('.mf-toast')).toHaveCount(3);await c.getByRole('button',{name:'Dismiss notification 4'}).click();await expect(c.locator('.mf-toast')).toHaveCount(2);
  c=await choose(page,'favorite-button');await c.getByRole('button').click();await expect(c.getByRole('button')).toHaveAttribute('aria-pressed','true');
  c=await choose(page,'quantity-stepper');await c.getByRole('button',{name:'Decrease quantity'}).click();await expect(c.locator('output')).toHaveText('0');await expect(c.getByRole('button',{name:'Decrease quantity'})).toBeDisabled();
  c=await choose(page,'reading-progress');await c.locator('.mf-scroll-region').evaluate(el=>el.scrollTop=el.scrollHeight);await expect(c.locator('progress')).toHaveAttribute('value','100');
  c=await choose(page,'horizontal-story');await c.getByRole('button',{name:'Next'}).click();await expect(c.locator('output')).toHaveText('2 / 4');
  c=await choose(page,'timeline-scrub');await c.getByRole('slider').fill('75');await expect(c.locator('output')).toHaveText('75%');
  c=await choose(page,'color-field');await c.getByRole('slider').fill('90');await expect(c.locator('output')).toHaveText('90°');
});
test('loading, carousel and workflow behaviors',async({page})=>{
  await page.goto('/');
  let c=await choose(page,'progress-loader');await c.getByRole('button',{name:'Run demo'}).click();await expect(c.locator('progress')).toHaveAttribute('value','100',{timeout:3500});
  await c.getByRole('button',{name:'Run demo'}).click();await c.getByRole('button',{name:'Cancel'}).click();await expect(c.locator('progress')).toHaveAttribute('value','0');
  c=await choose(page,'skeleton-loader');await c.getByRole('button',{name:'Show content'}).click();await expect(c.getByRole('heading',{name:'Content ready'})).toBeVisible();
  c=await choose(page,'carousel');await c.getByRole('button',{name:'Next'}).click();await expect(c.getByRole('status')).toHaveText('2 / 3');await expect(c.getByRole('heading',{name:'Edition two'})).toBeVisible();
  c=await choose(page,'workflow-stepper');await c.getByRole('button',{name:'Next'}).click();await c.getByRole('button',{name:'Next'}).click();await c.getByRole('button',{name:'Finish'}).click();await expect(c.getByRole('status')).toHaveText('Completed');
  c=await choose(page,'page-transition');await c.getByRole('button',{name:'Next'}).click();await expect(c.getByRole('heading',{name:'The middle'})).toBeVisible();
  c=await choose(page,'manual-marquee');await c.getByRole('button',{name:'Play motion'}).click();await expect(c.getByRole('button')).toHaveAttribute('aria-pressed','true');await c.getByRole('button',{name:'Pause motion'}).click();await expect(c.getByRole('button')).toHaveAttribute('aria-pressed','false');
});
test('production loading controllers and escaped caller content',async({page})=>{
  await page.goto('/');
  const observed=await page.evaluate(async()=>{
    const {mountComponent}=await import('/components/index.mjs');const root=document.createElement('div');document.body.append(root);
    const p=mountComponent('progress-loader',root,{demo:false,value:14});p.setProgress(78);const progress=root.querySelector('progress').value,buttonCount=root.querySelectorAll('button').length;p();
    const s=mountComponent('skeleton-loader',root,{demo:false,title:'<img src=x onerror=alert(1)>'});s.setLoading(false);const text=root.querySelector('h3').textContent,images=root.querySelectorAll('img').length;s();
    root.remove();return {progress,buttonCount,text,images};
  });
  expect(observed).toEqual({progress:78,buttonCount:0,text:'<img src=x onerror=alert(1)>',images:0});
});
test('optional image sources, safe links and real clipboard',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.route('**/fixture-image.svg',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="36"><rect width="64" height="36" fill="#245c4a"/></svg>'}));
  await page.goto('/');
  const checks=await page.evaluate(async()=>{
    const {mountComponent}=await import('/components/index.mjs');
    const root=document.createElement('div');root.id='image-fixture';document.querySelector('main').prepend(root);
    const unsafe=mountComponent('split-hero',root,{imageSrc:'javascript:alert(1)'});const unsafeImages=root.querySelectorAll('img').length;unsafe();
    const links=mountComponent('breadcrumb',root,{items:['One','Two','Three'],hrefs:['javascript:alert(1)','projects/item']});const hrefs=[...root.querySelectorAll('a')].map(a=>a.getAttribute('href'));links();
    const clean=mountComponent('image-reveal-card',root,{imageSrc:'/fixture-image.svg',imageAlt:'A green rectangle'});
    return {unsafeImages,hrefs,safeAlt:clean.element.querySelector('img').alt};
  });
  expect(checks).toEqual({unsafeImages:0,hrefs:['#','projects/item'],safeAlt:'A green rectangle'});
  const img=page.locator('#image-fixture img');await img.scrollIntoViewIfNeeded();
  await expect.poll(()=>img.evaluate(el=>el.complete&&el.naturalWidth===64)).toBe(true);
  const c=await choose(page,'copy-button');await c.getByRole('button',{name:'Copy'}).click();
  await expect(c.getByRole('status')).toHaveText('Copied');
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe('npm install motionforge');
});
test('accessibility scan for each mounted component and overall documentation',async({page})=>{
  test.setTimeout(150000);
  await page.goto('/');
  const issues=[];
  const overall=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  if(overall.violations.length)issues.push({component:'site',issues:overall.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});
  for(const meta of catalog){
    await choose(page,meta.id);
    const report=await new AxeBuilder({page}).include('#component-preview').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    if(report.violations.length)issues.push({component:meta.id,issues:report.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});
  }
  for(const [id,control] of [['modal-dialog','Open dialog'],['side-drawer','Open drawer'],['command-palette','Search commands'],['tooltip','What is this?']]){
    const c=await choose(page,id);
    const btn=c.getByRole('button',{name:control});
    if(id==='tooltip')await btn.focus();else await btn.click();
    const report=await new AxeBuilder({page}).include('#component-preview').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    if(report.violations.length)issues.push({component:id+' open',issues:report.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))});
    await page.keyboard.press('Escape');
  }
  expect(issues).toEqual([]);
});
