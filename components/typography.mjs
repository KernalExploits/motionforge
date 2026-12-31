import {button,escapeHtml as h,itemText as t,stringList,onClick,entrance,clamp} from './runtime.mjs';
function lines(ctx,o){
  const text=String(o.title??'Move with purpose.\nLeave room to breathe.');
  ctx.set(`<div class="mf-type-demo"><p class="mf-display-lines"><span class="mf-sr-only">${h(text)}</span>${text.split('\n').map(line=>`<span class="mf-line-mask" aria-hidden="true"><span>${h(line)}</span></span>`).join('')}</p>${button('Replay reveal','data-replay')}</div>`);
  const play=()=>ctx.all('.mf-line-mask > span').forEach((el,i)=>ctx.animate(el,[{transform:'translateY(105%)'},{transform:'translateY(0)'}],{delay:i*100,duration:500}));
  onClick(ctx,'[data-replay]',play);ctx.observer(ctx.element,entries=>{if(entries[0]?.isIntersecting)play();});
}
function stagger(ctx,o) {
  const text=String(o.title??'Details make the difference');
  ctx.set(`<div class="mf-type-demo"><p class="mf-word-stagger">${text.split(/\s+/).map(word=>`<span>${h(word)}</span>`).join(' ')}</p>${button('Replay words','data-replay')}</div>`);
  const play=()=>ctx.all('.mf-word-stagger span').forEach((el,i)=>ctx.animate(el,[{transform:'translateY(12px)'},{transform:'translateY(0)'}],{delay:i*55,duration:420,fill:'backwards'}));
  onClick(ctx,'[data-replay]',play);ctx.observer(ctx.element,entries=>{if(entries[0]?.isIntersecting)play();});
}
function cycle(ctx,o) {
  const labels=stringList(o.items,['Clarity','Rhythm','Character','Purpose']);
  ctx.set(`<div class="mf-type-demo"><p class="mf-kicker">${t(o.kicker,'DESIGN FOR')}</p><p class="mf-type-current" role="status">${h(labels[0])}</p>${button('Next word','data-next')}</div>`);
  let index=0;onClick(ctx,'[data-next]',()=>{index=(index+1)%labels.length;const el=ctx.q('[role=status]');el.textContent=labels[index];entrance(ctx,el);ctx.emit('change',{value:labels[index]});});
}
function countUp(ctx,o) {
  const value=Number.isFinite(Number(o.value))?clamp(Number(o.value),0,1e9):3200;
  const format=new Intl.NumberFormat(o.locale??undefined);
  ctx.set(`<div class="mf-type-demo"><p class="mf-kicker">${t(o.label,'TOTAL MILESTONES')}</p><p class="mf-stat"><span aria-hidden="true">${format.format(value)}</span><span class="mf-sr-only">${format.format(value)}</span></p>${button('Replay count','data-replay')}</div>`);
  const el=ctx.q('[aria-hidden=true]');let handle;
  const play=()=>{if(handle)ctx.cancelFrame(handle);if(ctx.reduced()){el.textContent=format.format(value);return;}let start;const tick=time=>{start??=time;const p=clamp((time-start)/900,0,1);el.textContent=format.format(Math.round(value*(1-(1-p)**3)));if(p<1&&!ctx.reduced())handle=ctx.frame(tick);else el.textContent=format.format(value);};handle=ctx.frame(tick);};
  onClick(ctx,'[data-replay]',play);
}
function tracking(ctx,o) {
  const text=String(o.title??'SPACE / FORM');
  ctx.set(`<div class="mf-type-demo"><p class="mf-tracking">${h(text)}</p><label for="${ctx.uid}-tracking">Letter spacing</label><input type="range" id="${ctx.uid}-tracking" min="-3" max="10" value="0"><output for="${ctx.uid}-tracking">0px</output></div>`);
  const range=ctx.q('input');ctx.listen(range,'input',()=>{ctx.q('.mf-tracking').style.letterSpacing=range.value+'px';ctx.q('output').value=range.value+'px';ctx.emit('tracking',{value:Number(range.value)});});
}
function underline(ctx,o) {
  const items=stringList(o.items,['Type','Layout','Motion']);
  ctx.set(`<div class="mf-underlines">${items.map((item,i)=>`<button type="button" data-choice="${i}">${h(item)}<span aria-hidden="true">&gt;</span></button>`).join('')}</div>`);
  onClick(ctx,'[data-choice]',(_,el)=>ctx.emit('select',{value:items[Number(el.dataset.choice)]}));
}
export const typography=[
 ['line-reveal','Line reveal','Masked lines, accessible full phrase and replay.',lines],
 ['word-stagger','Word stagger','Staggered word motion without fragmenting text reading.',stagger],
 ['text-cycle','Text cycle','User-controlled cycling; live word update with no auto-play.',cycle],
 ['count-up','Count-up metric','Frame-timed numeric reveal with unchanged accessible value.',countUp],
 ['tracking-lab','Tracking lab','Native range control adjusts real letter-spacing.',tracking],
 ['underline-links','Underline actions','Precise focus and hover underline micro-interactions.',underline],
].map(([id,name,description,mount])=>({id,name,description,category:'Typography',mount}));
