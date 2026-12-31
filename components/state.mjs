import {button,escapeHtml as h,itemText as t,stringList,onClick,entrance,clamp} from './runtime.mjs';
function dialog(ctx,o,drawer=false) {
  ctx.set(`<div class="mf-center">${button(o.label??(drawer?'Open drawer':'Open dialog'),'data-open')}</div><dialog class="mf-dialog ${drawer?'mf-side-dialog':''}" aria-labelledby="${ctx.uid}-title"><div class="mf-dialog-head"><h3 id="${ctx.uid}-title">${t(o.title,drawer?'Workspace settings':'Review changes')}</h3>${button('Close','data-close')}</div><p>${t(o.text,drawer?'Use this panel for focused secondary tasks.':'Review your changes before confirming the action.')}</p><div class="mf-inline-controls">${button('Cancel','data-cancel')}${button(o.confirm??'Confirm','data-confirm')}</div></dialog>`);
  const dialog=ctx.q('dialog'),open=ctx.q('[data-open]');
  onClick(ctx,'[data-open]',()=>{if(!dialog.open){dialog.showModal();ctx.q('[data-close]').focus();entrance(ctx,dialog);ctx.emit('open');}});
  onClick(ctx,'[data-close], [data-cancel]',()=>dialog.close('cancel'));
  onClick(ctx,'[data-confirm]',()=>dialog.close('confirm'));
  ctx.listen(dialog,'close',()=>{if(open.isConnected)open.focus();ctx.emit(dialog.returnValue==='confirm'?'confirm':'close');dialog.returnValue='';});
  ctx.cleanups.push(()=>{if(dialog.open)dialog.close();});
}
function tabs(ctx,o) {
  const labels=stringList(o.items,['Overview','Details','Activity']),panels=Array.isArray(o.panels)&&o.panels.length===labels.length?o.panels.map(String):labels.map(l=>l+' content. Change tabs with the keyboard or touch.');
  ctx.set(`<div class="mf-tabs"><div role="tablist" aria-label="${t(o.label,'Project panels')}">${labels.map((l,i)=>`<button type="button" role="tab" id="${ctx.uid}-tab-${i}" aria-controls="${ctx.uid}-panel-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${h(l)}</button>`).join('')}</div>${panels.map((s,i)=>`<section id="${ctx.uid}-panel-${i}" role="tabpanel" aria-labelledby="${ctx.uid}-tab-${i}" tabindex="0" ${i===0?'':'hidden'}><h3>${h(labels[i])}</h3><p>${h(s)}</p></section>`).join('')}</div>`);
  const tabs=ctx.all('[role=tab]'),pages=ctx.all('[role=tabpanel]');
  function select(i,focus=false){tabs.forEach((tab,j)=>{tab.setAttribute('aria-selected',String(i===j));tab.tabIndex=i===j?0:-1;pages[j].hidden=i!==j;});if(focus)tabs[i].focus();entrance(ctx,pages[i]);ctx.emit('change',{index:i,value:labels[i]});}
  tabs.forEach((tab,i)=>{ctx.listen(tab,'click',()=>select(i));ctx.listen(tab,'keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft')next=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();select(next,true);});});
}
function accordion(ctx,o) {
  const items=(Array.isArray(o.entries)&&o.entries.length?o.entries:[{title:'How do I start?',text:'Choose a component and connect its action callback.'},{title:'What about motion?',text:'Your system reduced-motion setting is respected.'},{title:'How do I remove it?',text:'Call the cleanup returned by mountComponent.'}]).map(i=>({title:String(i.title),text:String(i.text)}));
  ctx.set(`<div class="mf-accordion">${items.map((entry,i)=>`<details ${i===0?'open':''}><summary>${h(entry.title)}<span aria-hidden="true">+</span></summary><p>${h(entry.text)}</p></details>`).join('')}</div>`);
  ctx.all('details').forEach((node,index)=>ctx.listen(node,'toggle',()=>{if(node.open)entrance(ctx,node.querySelector('p'));if(o.single&&node.open)ctx.all('details').forEach(el=>{if(el!==node)el.open=false;});ctx.emit('toggle',{index,open:node.open});}));
}
function carousel(ctx,o) {
  const labels=stringList(o.items,['Edition one','Edition two','Edition three']);
  ctx.set(`<div class="mf-carousel" role="region" aria-roledescription="carousel" aria-label="${t(o.label,'Portfolio carousel')}"><div class="mf-carousel-scene">${labels.map((l,i)=>`<article aria-roledescription="slide" aria-label="${i+1} of ${labels.length}" ${i===0?'':'hidden'} class="mf-slide"><span class="mf-kicker">EDITION ${i+1}</span><h3>${h(l)}</h3><i aria-hidden="true"></i></article>`).join('')}</div><div class="mf-inline-controls">${button('Previous','data-step="-1"')}${button('Next','data-step="1"')}<span role="status">1 / ${labels.length}</span></div></div>`);
  const slides=ctx.all('.mf-slide');let index=0;
  const update=(n)=>{index=(n+slides.length)%slides.length;slides.forEach((s,i)=>s.hidden=i!==index);ctx.q('[role=status]').textContent=`${index+1} / ${labels.length}`;entrance(ctx,slides[index]);ctx.emit('slide',{index,value:labels[index]});};
  onClick(ctx,'[data-step]',(_,n)=>update(index+Number(n.dataset.step)));
}
function stepper(ctx,o) {
  const labels=stringList(o.items,['Design','Build','Review']);let index=0;
  ctx.set(`<div class="mf-stepper"><ol>${labels.map((l,i)=>`<li ${i===0?'aria-current="step"':''}><span>${i+1}</span>${h(l)}</li>`).join('')}</ol><p role="status">${h(labels[0])}</p><div class="mf-inline-controls">${button('Back','data-prev disabled')}${button('Next','data-next')}</div></div>`);
  const rows=ctx.all('li'),prev=ctx.q('[data-prev]'),next=ctx.q('[data-next]');
  function sync(){rows.forEach((el,i)=>{if(i===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');el.classList.toggle('is-done',i<index);});ctx.q('[role=status]').textContent=`Step ${index+1}: ${labels[index]}`;prev.disabled=index===0;next.textContent=index===labels.length-1?'Finish':'Next';}
  ctx.listen(prev,'click',()=>{index=Math.max(0,index-1);sync();ctx.emit('step',{index,value:labels[index]});});
  ctx.listen(next,'click',()=>{if(index===labels.length-1){ctx.q('[role=status]').textContent='Completed';ctx.emit('complete');}else{index++;sync();ctx.emit('step',{index,value:labels[index]});}});sync();
}
function progress(ctx,o) {
  const demo=o.demo!==false;
  ctx.set(`<div class="mf-loader"><label for="${ctx.uid}-progress">${t(o.label,'Progress')}</label><progress id="${ctx.uid}-progress" value="0" max="100"></progress><output aria-live="polite">0%</output>${demo?`<p class="mf-muted">Demo only: simulates a short task. Production callers set actual progress.</p><div class="mf-inline-controls">${button('Run demo','data-start')}${button('Cancel','data-cancel disabled')}</div>`:''}</div>`);
  let handle=null;
  function set(value){const n=Number(value);if(!Number.isFinite(n))throw new TypeError('Progress must be finite');const normalized=clamp(n,0,100);ctx.q('progress').value=normalized;ctx.q('output').value=Math.round(normalized)+'%';}
  ctx.destroy.setProgress=set;
  if(demo){
    const start=ctx.q('[data-start]'),cancel=ctx.q('[data-cancel]');
    const stop=()=>{if(handle!==null){ctx.clear(handle);handle=null;}start.disabled=false;cancel.disabled=true;};
    ctx.listen(start,'click',()=>{stop();let n=0;set(n);start.disabled=true;cancel.disabled=false;const next=()=>{n+=20;set(n);if(n<100)handle=ctx.timeout(next,180);else{stop();ctx.emit('demo-complete');}};handle=ctx.timeout(next,180);});
    ctx.listen(cancel,'click',()=>{stop();set(0);ctx.emit('demo-cancel');});
  }
  set(o.value??0);
}
function skeleton(ctx,o) {
  ctx.set(`<div class="mf-skeleton-demo"><div class="mf-skeleton" aria-hidden="true"><i></i><i></i><i></i></div><article class="mf-loaded" hidden><h3>${t(o.title,'Content ready')}</h3><p>${t(o.text,'The actual content occupies the reserved space.')}</p></article><p role="status">Loading…</p>${o.demo===false?'':button('Show content','data-toggle')}</div>`);
  let loading=true;const status=ctx.q('[role=status]'),placeholder=ctx.q('.mf-skeleton'),content=ctx.q('.mf-loaded'),toggle=ctx.q('[data-toggle]');
  function setLoading(value){loading=Boolean(value);placeholder.hidden=!loading;content.hidden=loading;status.textContent=loading?'Loading…':'Content ready';if(toggle)toggle.textContent=loading?'Show content':'Show loading state';if(!loading)entrance(ctx,content);}
  ctx.destroy.setLoading=setLoading;
  if(toggle)ctx.listen(toggle,'click',()=>{setLoading(!loading);ctx.emit('loading',{value:loading});});setLoading(o.loading??true);
}
function transition(ctx,o) {
  const labels=stringList(o.items,['The opening','The middle','The close']);
  ctx.set(`<div class="mf-transition"><div class="mf-transition-stage"><p class="mf-kicker">SECTION 01</p><h3>${h(labels[0])}</h3></div><div class="mf-inline-controls">${button('Previous','data-step="-1"')}${button('Next','data-step="1"')}</div><p class="mf-muted" role="status">Section 1 of ${labels.length}</p></div>`);
  let index=0;const stage=ctx.q('.mf-transition-stage');
  onClick(ctx,'[data-step]',(_,n)=>{index=(index+Number(n.dataset.step)+labels.length)%labels.length;stage.querySelector('h3').textContent=labels[index];stage.querySelector('.mf-kicker').textContent='SECTION '+String(index+1).padStart(2,'0');stage.style.setProperty('--scene',String(index));ctx.animate(stage,[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:300});ctx.q('[role=status]').textContent=`Section ${index+1} of ${labels.length}`;ctx.emit('navigate',{index,value:labels[index]});});
}
function marquee(ctx,o) {
  const labels=stringList(o.items,['FORM','RHYTHM','PACE','FLOW','DETAIL']);
  ctx.set(`<div class="mf-marquee"><div class="mf-marquee-window" role="region" aria-label="Motion words" tabindex="0"><div class="mf-marquee-line">${labels.map(l=>`<span>${h(l)}</span>`).join('')}${labels.map(l=>`<span aria-hidden="true">${h(l)}</span>`).join('')}</div></div>${button('Play motion','data-play aria-pressed="false"')}</div>`);
  let playing=false,inView=true;const line=ctx.q('.mf-marquee-line'),btn=ctx.q('button');
  const sync=()=>{line.classList.toggle('is-playing',playing&&!ctx.reduced()&&inView&&!ctx.doc.hidden);btn.setAttribute('aria-pressed',String(playing));btn.textContent=playing?'Pause motion':'Play motion';btn.disabled=ctx.reduced();if(btn.disabled)btn.textContent='Reduced motion enabled';};
  ctx.listen(btn,'click',()=>{playing=!playing;sync();ctx.emit('motion',{value:playing});});ctx.listen(ctx.doc,'visibilitychange',sync);ctx.observer(ctx.element,entries=>{inView=Boolean(entries[0]?.isIntersecting);sync();});if(ctx.media)ctx.listen(ctx.media,'change',()=>{playing=false;sync();});sync();
}
export const state=[
 ['modal-dialog','Modal dialog','Native dialog with labeled action, Escape and focus restoration.',(ctx,o)=>dialog(ctx,o,false)],
 ['side-drawer','Side drawer','Native modal side panel; keyboard focus stays within panel.',(ctx,o)=>dialog(ctx,o,true)],
 ['tabs','Tabs','Roving tabindex, arrows, Home/End, tabpanel labels.',tabs],
 ['accordion','Accordion','Native details controls with optional single-open mode.',accordion],
 ['carousel','Manual carousel','Explicit previous/next controls, no unexpected auto-rotation.',carousel],
 ['workflow-stepper','Workflow stepper','Tracks real step and completion state; callback on each change.',stepper],
 ['progress-loader','Progress loader','Set real progress; labeled optional demo simulates a task.',progress],
 ['skeleton-loader','Skeleton loader','Caller-controlled loading state, stable content space and status.',skeleton],
 ['page-transition','Content transition','Local navigation transitions with live section state.',transition],
 ['manual-marquee','Manual marquee','Opt-in moving text with pause and reduced-motion support.',marquee],
].map(([id,name,description,mount])=>({id,name,description,category:'Panels & state',mount}));
