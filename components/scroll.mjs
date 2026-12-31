import {button,escapeHtml as h,itemText as t,stringList,onClick,entrance,scrollPercent,observeScroll,clamp} from './runtime.mjs';
const defaultScenes=['01 / Observe','02 / Experiment','03 / Refine','04 / Ship'];
const sceneArticles=items=>items.map((label,i)=>`<article class="mf-scene"><span class="mf-kicker">CHAPTER ${i+1}</span><h3>${h(label)}</h3><p>Explore the design sequence one intentional step at a time.</p></article>`).join('');
function progress(ctx,o) {
  const items=stringList(o.items,defaultScenes);
  ctx.set(`<div class="mf-scroll-module"><div class="mf-progress-label"><label for="${ctx.uid}-scroll-progress">Reading progress</label><output>0%</output></div><progress id="${ctx.uid}-scroll-progress" max="100" value="0"></progress><div class="mf-scroll-region" tabindex="0" role="region" aria-label="Scrollable story">${sceneArticles(items)}</div></div>`);
  observeScroll(ctx,ctx.q('.mf-scroll-region'),p=>{const n=Math.round(p*100);ctx.q('progress').value=n;ctx.q('output').value=n+'%';});
}
function sticky(ctx,o) {
  const labels=stringList(o.items,defaultScenes);
  ctx.set(`<div class="mf-sticky-scroll"><div class="mf-sticky-header"><span class="mf-kicker">CURRENT CHAPTER</span><strong>${h(labels[0])}</strong></div><div class="mf-scroll-region" tabindex="0" role="region" aria-label="Scroll through chapters">${sceneArticles(labels)}</div></div>`);
  const region=ctx.q('.mf-scroll-region'),header=ctx.q('strong');let selected=0;
  observeScroll(ctx,region,p=>{const next=Math.min(labels.length-1,Math.floor(p*labels.length));if(next!==selected){selected=next;header.textContent=labels[next];entrance(ctx,header);ctx.emit('chapter',{index:next,value:labels[next]});}});
}
function horizontal(ctx,o) {
  const items=stringList(o.items,['Origins','Shape','Scale','Finish']);
  ctx.set(`<div class="mf-horizontal-story"><div class="mf-horizontal-strip" tabindex="0" role="region" aria-label="Horizontal chapters">${items.map((s,i)=>`<article class="mf-horizontal-scene"><span class="mf-kicker">CHAPTER ${i+1}</span><h3>${h(s)}</h3><span aria-hidden="true">${String(i+1).padStart(2,'0')}</span></article>`).join('')}</div><div class="mf-inline-controls">${button('Previous','data-step="-1"')}${button('Next','data-step="1"')}<output>1 / ${items.length}</output></div></div>`);
  const strip=ctx.q('.mf-horizontal-strip'),slides=ctx.all('.mf-horizontal-scene');
  const step=()=>slides[1]?slides[1].offsetLeft-slides[0].offsetLeft:1;
  const sync=()=>{const index=clamp(Math.round(strip.scrollLeft/Math.max(step(),1)),0,items.length-1);ctx.q('output').value=`${index+1} / ${items.length}`;ctx.q('[data-step="-1"]').disabled=index===0;ctx.q('[data-step="1"]').disabled=index===items.length-1;};
  ctx.listen(strip,'scroll',sync,{passive:true});onClick(ctx,'[data-step]',(_,n)=>strip.scrollBy({left:step()*Number(n.dataset.step),behavior:ctx.reduced()?'instant':'smooth'}));sync();
}
function parallax(ctx,o) {
  ctx.set(`<div class="mf-parallax-scroll" tabindex="0" role="region" aria-label="Scroll to reveal layers"><div class="mf-parallax-inner"><div class="mf-parallax-art" aria-hidden="true"><i></i><i></i><i></i></div><div class="mf-parallax-copy"><span class="mf-kicker">${t(o.kicker,'LAYER STUDY')}</span><h3>${t(o.title,'Depth without clutter.')}</h3><p>Scroll the panel to view different layers.</p></div><div class="mf-parallax-end">The end.</div></div></div>`);
  const region=ctx.q('.mf-parallax-scroll'),art=ctx.q('.mf-parallax-art');
  observeScroll(ctx,region,p=>{art.style.setProperty('--scroll',ctx.reduced()?'0px':Math.round(p*60)+'px');});if(ctx.media)ctx.listen(ctx.media,'change',()=>art.style.setProperty('--scroll','0px'));
}
function stage(ctx,o) {
  ctx.set(`<div class="mf-stage"><div class="mf-stage-art" aria-hidden="true"><i></i><i></i></div><p class="mf-kicker">SCROLL SCRUB / LAB</p><label for="${ctx.uid}-scrub">${t(o.label,'Scrub timeline')}</label><input id="${ctx.uid}-scrub" type="range" min="0" max="100" value="0"><output>0%</output></div>`);
  const r=ctx.q('input'),art=ctx.q('.mf-stage-art');
  ctx.listen(r,'input',()=>{const v=Number(r.value);art.style.setProperty('--stage-turn',(v*2.1)+'deg');art.style.setProperty('--stage-offset',(v*.45)+'px');ctx.q('output').value=v+'%';ctx.emit('scrub',{value:v/100});});
}
function sectionReveal(ctx,o) {
  const items=stringList(o.items,['Define the goal','Choose the hierarchy','Build the interaction','Verify the result']);
  ctx.set(`<div class="mf-scroll-module"><div class="mf-scroll-region mf-reveal-region" tabindex="0" role="region" aria-label="Reveal steps">${items.map((item,i)=>`<article class="mf-reveal-step"><strong aria-hidden="true">${String(i+1).padStart(2,'0')}</strong><h3>${h(item)}</h3></article>`).join('')}</div></div>`);
  const region=ctx.q('.mf-reveal-region');for(const el of ctx.all('.mf-reveal-step'))ctx.observer(el,entries=>{if(entries[0]?.isIntersecting)entrance(ctx,el);},{root:region,threshold:.35});
}
export const scroll=[
 ['reading-progress','Reading progress','Native progress reports actual local scroll position.',progress],
 ['sticky-story','Chapter story','Scroll-driven chapter indicator with content accessible.',sticky],
 ['horizontal-story','Horizontal story','Snap chapters with scroll buttons and reduced motion.',horizontal],
 ['parallax-layers','Parallax layers','Bounded local scrolling offsets decorative layers.',parallax],
 ['timeline-scrub','Timeline scrub','Native range directly controls a visual timeline.',stage],
 ['section-reveal','Section reveal','Intersection observer animates each visible chapter; no hidden text.',sectionReveal],
].map(([id,name,description,mount])=>({id,name,description,category:'Scroll & storytelling',mount}));
