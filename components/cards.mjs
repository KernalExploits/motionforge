import {button, escapeHtml as h,itemText as t,stringList,onClick,wireActions,entrance,setPressed,clamp,optionalImage} from './runtime.mjs';
function imageReveal(ctx,o) {
  const image=optionalImage(o.imageSrc,o.imageAlt);
  ctx.set(`<article class="mf-reveal-card"><div class="mf-card-art" ${image?'':'aria-hidden="true"'}>${image||'<i></i><i></i>'}</div><div class="mf-card-body"><p class="mf-kicker">${t(o.kicker,'CASE STUDY / 01')}</p><h3>${t(o.title,'Material studies')}</h3><p>${t(o.text,'A small exploration of structure and scale.')}</p>${button(o.cta??'View project','data-action="view"')}</div></article>`);
  wireActions(ctx);const art=ctx.q('.mf-card-art');
  onClick(ctx,'[data-action]',()=>ctx.animate(art,[{clipPath:'inset(30% 0 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:450}));
}
function tilt(ctx,o) {
  ctx.set(`<article class="mf-tilt-card"><button class="mf-tilt-surface" type="button"><span class="mf-kicker">${t(o.kicker,'POINTER STUDY')}</span><strong>${t(o.title,'Objects in space.')}</strong><span>${t(o.text,'Move across the card, or focus and press.')}</span><i aria-hidden="true"></i></button></article>`);
  const node=ctx.q('button');
  ctx.listen(node,'pointermove',e=>{if(ctx.reduced()||e.pointerType==='touch')return;const r=node.getBoundingClientRect();node.style.setProperty('--rx',`${clamp((e.clientY-r.top-r.height/2)/15,-8,8)}deg`);node.style.setProperty('--ry',`${clamp((e.clientX-r.left-r.width/2)/12,-10,10)}deg`);});
  const reset=()=>{node.style.setProperty('--rx','0deg');node.style.setProperty('--ry','0deg');};
  ctx.listen(node,'pointerleave',reset);ctx.listen(node,'blur',reset);if(ctx.media)ctx.listen(ctx.media,'change',reset);
  ctx.listen(node,'click',()=>ctx.emit('select',{value:o.title??'Objects in space.'}));
}
function expandable(ctx,o) {
  ctx.set(`<details class="mf-expand-card"><summary><span><span class="mf-kicker">${t(o.kicker,'PROJECT 02')}</span><strong>${t(o.title,'Open the brief')}</strong></span><span aria-hidden="true">+</span></summary><p>${t(o.text,'The project combines considered type, careful spacing and useful interactive feedback.')}</p>${button(o.cta??'See deliverables','data-action="deliverables"')}</details>`);
  wireActions(ctx);ctx.listen(ctx.q('details'),'toggle',()=>{const d=ctx.q('details');if(d.open)entrance(ctx,ctx.q('p'));ctx.emit('toggle',{open:d.open});});
}
function filterCards(ctx,o) {
  const entries=(Array.isArray(o.entries)&&o.entries.length?o.entries:[{name:'Grid study',category:'Layout'},{name:'Studio deck',category:'Type'},{name:'Fold system',category:'Layout'},{name:'Soft reveal',category:'Motion'}]).map(entry=>({name:String(entry.name),category:String(entry.category)}));
  const filters=['All',...new Set(entries.map(e=>e.category))];
  ctx.set(`<div class="mf-filter"><div class="mf-chip-row">${filters.map((f,i)=>button(f,`data-filter="${i}" aria-pressed="${i===0}"`)).join('')}</div><div class="mf-card-grid">${entries.map((e,i)=>`<button type="button" class="mf-mini-card" data-entry="${i}"><span class="mf-kicker">${h(e.category)}</span><strong>${h(e.name)}</strong><span aria-hidden="true">&gt;</span></button>`).join('')}</div><p class="mf-muted" role="status">${entries.length} projects</p></div>`);
  const btns=ctx.all('[data-filter]'),cards=ctx.all('[data-entry]');
  btns.forEach((btn,i)=>ctx.listen(btn,'click',()=>{setPressed(btns,i);let count=0;cards.forEach((card,j)=>{card.hidden=i!==0&&entries[j].category!==filters[i];if(!card.hidden){count++;entrance(ctx,card);}});ctx.q('[role=status]').textContent=`${count} projects`;ctx.emit('filter',{value:filters[i]});}));
  onClick(ctx,'[data-entry]',(_,n)=>ctx.emit('select',{value:entries[Number(n.dataset.entry)].name}));
}
function compareCard(ctx,o) {
  const labels=stringList(o.items,['Monthly','Annual']);
  const prices=Array.isArray(o.prices)&&o.prices.length===labels.length?o.prices.map(String):labels.map((_,i)=>i?'$19':'$24');
  ctx.set(`<article class="mf-price-card"><div class="mf-chip-row">${labels.map((l,i)=>button(l,`data-plan="${i}" aria-pressed="${i===0}"`)).join('')}</div><p class="mf-kicker">${t(o.title,'STUDIO PLAN')}</p><div class="mf-price" aria-live="polite">${h(prices[0])}<small> / mo</small></div><p>${t(o.text,'Everything needed for focused work.')}</p>${button('Select plan','data-select')}</article>`);
  const controls=ctx.all('[data-plan]');let selected=0;
  controls.forEach((el,i)=>ctx.listen(el,'click',()=>{selected=i;setPressed(controls,i);ctx.q('.mf-price').innerHTML=`${h(prices[i])}<small> / mo</small>`;entrance(ctx,ctx.q('.mf-price'));ctx.emit('change',{value:labels[i],price:prices[i]});}));
  onClick(ctx,'[data-select]',()=>ctx.emit('select',{value:labels[selected],price:prices[selected]}));
}
function beforeAfter(ctx,o) {
  ctx.set(`<div class="mf-before-after"><div class="mf-comparison" aria-hidden="true"><div class="mf-comparison-before">${t(o.before,'Before')}</div><div class="mf-comparison-after">${t(o.after,'After')}</div><i class="mf-comparison-line"></i></div><label for="${ctx.uid}-compare">Compare before and after</label><input id="${ctx.uid}-compare" type="range" min="0" max="100" value="50"><output for="${ctx.uid}-compare">50%</output></div>`);
  const range=ctx.q('input'),visual=ctx.q('.mf-comparison');
  const update=()=>{visual.style.setProperty('--cut',range.value+'%');ctx.q('output').value=range.value+'%';ctx.emit('compare',{value:Number(range.value)});};
  ctx.listen(range,'input',update);
}
export const cards=[
 ['image-reveal-card','Image reveal card','CTA replays a clipped image reveal; supports custom copy.',imageReveal],
 ['tilt-card','Perspective card','Bounded pointer tilt with keyboard-accessible activation.',tilt],
 ['expandable-card','Expandable brief','Native details disclosure with progressive enhancement.',expandable],
 ['filter-cards','Filterable cards','Category filters with live result count and selection.',filterCards],
 ['comparison-card','Pricing switcher','Changes real selected price and submission callback.',compareCard],
 ['before-after','Before / after slider','Keyboard-friendly native range controls a visual split.',beforeAfter],
].map(([id,name,description,mount])=>({id,name,description,category:'Cards & content',mount}));
