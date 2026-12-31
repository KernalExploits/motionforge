import {button, escapeHtml as h, itemText as t, stringList, onClick, wireActions, entrance, setPressed, safeHref, optionalImage} from './runtime.mjs';
const buttons = (items, attr) => items.map((item,i) => button(item,`${attr}="${i}"`)).join('');
const navItems = o => stringList(o.items, ['Studio','Work','About']);
function nav(ctx, o) {
  const labels = navItems(o);
  ctx.set(`<nav class="mf-nav" aria-label="${t(o.label,'Primary')}"><strong>${t(o.brand,'FORMA.')}</strong><div class="mf-nav-links">${labels.map((label,i)=>`<button type="button" data-index="${i}" aria-pressed="${i===0}">${h(label)}</button>`).join('')}<span class="mf-nav-marker" aria-hidden="true"></span></div></nav>`);
  const links = ctx.all('[data-index]');
  const mark = ctx.q('.mf-nav-marker');
  function select(index, emit = false) {
    setPressed(links,index);
    const btn = links[index]; mark.style.width = btn.offsetWidth+'px'; mark.style.height = btn.offsetHeight+'px'; mark.style.transform = `translate(${btn.offsetLeft}px,${btn.offsetTop}px)`;
    if (emit) ctx.emit('navigate',{index,value:labels[index]});
  }
  links.forEach((node,i)=>ctx.listen(node,'click',()=>select(i,true)));
  let active = 0; ctx.listen(ctx.element,'click',e=>{const btn=e.target.closest('[data-index]');if(btn) active=Number(btn.dataset.index);});
  if (ctx.win.ResizeObserver) { const ro = new ctx.win.ResizeObserver(()=>select(active));ro.observe(ctx.q('.mf-nav-links'));ctx.cleanups.push(()=>ro.disconnect());}
  ctx.frame(()=>select(0));
}
function menu(ctx,o) {
  const labels = navItems(o);
  ctx.set(`<div class="mf-menu"><div class="mf-menu-head"><strong>${t(o.brand,'FORMA.')}</strong>${button('Menu',`aria-expanded="false" aria-controls="${ctx.uid}-links" data-toggle`)}</div><nav id="${ctx.uid}-links" hidden aria-label="Menu">${buttons(labels,'data-nav')}</nav></div>`);
  const toggle=ctx.q('[data-toggle]'),panel=ctx.q('nav');
  const set=open=>{panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open) entrance(ctx,panel);};
  ctx.listen(toggle,'click',()=>set(panel.hidden));
  onClick(ctx,'[data-nav]',(_,n)=>{ctx.emit('navigate',{value:labels[Number(n.dataset.nav)]});set(false);toggle.focus();});
  ctx.listen(ctx.element,'keydown',e=>{if(e.key==='Escape'&&!panel.hidden){set(false);toggle.focus();}});
}
function breadcrumb(ctx,o) {
  const labels = stringList(o.items,['Home','Projects','Motion']);
  ctx.set(`<nav aria-label="Breadcrumb"><ol class="mf-breadcrumb">${labels.map((label,i)=>`<li>${i===labels.length-1?`<span aria-current="page">${h(label)}</span>`:`<a href="${safeHref(o.hrefs?.[i]??'#')}" data-crumb="${i}">${h(label)}</a><span aria-hidden="true">/</span>`}</li>`).join('')}</ol></nav>`);
  onClick(ctx,'[data-crumb]',(e,n)=>{if(!o.hrefs?.[Number(n.dataset.crumb)])e.preventDefault();ctx.emit('navigate',{value:labels[Number(n.dataset.crumb)]});});
}
function command(ctx,o) {
  const items=stringList(o.items,['Open settings','New project','Find documents','Export motion']);
  ctx.set(`<div class="mf-command-launch">${button('Search commands','data-open')}<span class="mf-key">Search</span></div><dialog aria-labelledby="${ctx.uid}-title" class="mf-dialog"><div class="mf-dialog-head"><h3 id="${ctx.uid}-title">${t(o.title,'Commands')}</h3>${button('Close','data-close')}</div><label for="${ctx.uid}-search">Filter commands</label><input type="search" id="${ctx.uid}-search" placeholder="Type to filter"><div class="mf-command-results">${items.map((item,i)=>button(item,`data-result="${i}"`)).join('')}</div><p role="status" class="mf-muted"></p></dialog>`);
  const dialog = ctx.q('dialog'),open=ctx.q('[data-open]'),search=ctx.q('input'),status=ctx.q('[role=status]');
  const results=ctx.all('[data-result]');
  function filter(){const needle=search.value.trim().toLowerCase();let count=0;results.forEach((el,i)=>{el.hidden=!items[i].toLowerCase().includes(needle);if(!el.hidden)count++;});status.textContent=`${count} commands found`;}
  ctx.listen(open,'click',()=>{if(!dialog.open){dialog.showModal();search.value='';filter();search.focus();}});
  onClick(ctx,'[data-close]',()=>dialog.close());
  onClick(ctx,'[data-result]',(_,n)=>{ctx.emit('command',{value:items[Number(n.dataset.result)]});dialog.close();});
  ctx.listen(search,'input',filter);ctx.listen(dialog,'close',()=>open.focus());
  ctx.listen(dialog,'keydown',e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;const visible=results.filter(n=>!n.hidden);if(!visible.length)return;e.preventDefault();const index=visible.indexOf(ctx.doc.activeElement);visible[(index+(e.key==='ArrowDown'?1:-1)+visible.length)%visible.length].focus();});
  ctx.cleanups.push(()=>{if(dialog.open)dialog.close();});
}
function splitHero(ctx,o) {
  const image=optionalImage(o.imageSrc,o.imageAlt);
  ctx.set(`<section class="mf-hero mf-split"><div><p class="mf-kicker">${t(o.kicker,'INDEPENDENT STUDIO')}</p><h3>${t(o.title,'Ideas in motion.')}</h3><p>${t(o.text,'Focused digital experiences, crafted for people.')}</p>${button(o.cta??'Explore work','data-action="explore"')}</div><div class="mf-shape-art" ${image?'':'aria-hidden="true"'}>${image||'<i></i><i></i><i></i>'}</div></section>`);
  wireActions(ctx);entrance(ctx,ctx.q('.mf-shape-art'));
}
function editorialHero(ctx,o) {
  ctx.set(`<section class="mf-hero mf-editorial"><p class="mf-kicker">${t(o.kicker,'FIELD NOTES / 001')}</p><h3>${t(o.title,'Make room for rhythm.')}</h3><div class="mf-editorial-foot"><p>${t(o.text,'A considered collection of the things we make.')}</p>${button(o.cta??'Read the story','data-action="read"')}</div></section>`);
  wireActions(ctx);entrance(ctx);
}
function productHero(ctx,o) {
  const labels=stringList(o.items,['Precision','Focus','Speed']);
  ctx.set(`<section class="mf-hero mf-product"><div><p class="mf-kicker">${t(o.kicker,'BUILT TO FLOW')}</p><h3>${t(o.title,'An instrument for ideas.')}</h3><div class="mf-chip-row">${labels.map((label,i)=>button(label,`data-feature="${i}" aria-pressed="${i===0}"`)).join('')}</div></div><div class="mf-product-visual"><div class="mf-product-disc"></div><span data-current>${h(labels[0])}</span></div></section>`);
  const controls=ctx.all('[data-feature]'),disc=ctx.q('.mf-product-disc'),current=ctx.q('[data-current]');
  controls.forEach((n,i)=>ctx.listen(n,'click',()=>{setPressed(controls,i);current.textContent=labels[i];disc.style.setProperty('--turn',`${i*65}deg`);ctx.emit('feature',{value:labels[i]});}));
}
export const navigation = [
 ['animated-nav','Animated navigation','Responsive, active navigation with measured sliding indicator.',nav],
 ['disclosure-menu','Disclosure menu','Compact navigation with Escape and focus restoration.',menu],
 ['breadcrumb','Breadcrumb trail','Semantic responsive location path with configurable links.',breadcrumb],
 ['command-palette','Command palette','Native modal, search, arrow keys and command callback.',command],
 ['split-hero','Split hero','Editorial copy with original geometric art and CTA.',splitHero],
 ['editorial-hero','Editorial hero','Large type, clear hierarchy, and primary action.',editorialHero],
 ['product-hero','Product hero','Feature selector changes the product visual state.',productHero],
].map(([id,name,description,mount])=>({id,name,description,category:'Navigation & layout',mount}));
