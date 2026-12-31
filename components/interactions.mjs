import {button,escapeHtml as h,itemText as t,stringList,onClick,entrance,setPressed,clamp} from './runtime.mjs';
function magnetic(ctx,o) {
  ctx.set(`<div class="mf-center">${button(o.label??'Pull me','data-magnetic')}</div>`);
  const node=ctx.q('button');
  const reset=()=>{node.style.setProperty('--mx','0px');node.style.setProperty('--my','0px');};
  ctx.listen(node,'pointermove',e=>{if(ctx.reduced()||e.pointerType==='touch')return;const r=node.getBoundingClientRect();node.style.setProperty('--mx',clamp((e.clientX-r.left-r.width/2)*.2,-14,14)+'px');node.style.setProperty('--my',clamp((e.clientY-r.top-r.height/2)*.3,-8,8)+'px');});
  ctx.listen(node,'pointerleave',reset);ctx.listen(node,'blur',reset);if(ctx.media)ctx.listen(ctx.media,'change',reset);
  onClick(ctx,'button',()=>ctx.emit('activate'));
}
function ripple(ctx,o) {
  ctx.set(`<div class="mf-center">${button(o.label??'Press to ripple','data-ripple')}</div>`);
  const node=ctx.q('button');
  ctx.listen(node,'click',e=>{if(!ctx.reduced()){const ring=ctx.doc.createElement('span');ring.className='mf-ripple-ring';ring.setAttribute('aria-hidden','true');const rect=node.getBoundingClientRect();ring.style.left=(e.detail?e.clientX-rect.left:rect.width/2)+'px';ring.style.top=(e.detail?e.clientY-rect.top:rect.height/2)+'px';node.append(ring);ctx.animate(ring,[{transform:'translate(-50%,-50%) scale(0)',opacity:.7},{transform:'translate(-50%,-50%) scale(7)',opacity:0}],{duration:500});ctx.timeout(()=>ring.remove(),510);}ctx.emit('activate');});
}
function copy(ctx,o) {
  const value=String(o.value??'npm install motionforge');
  ctx.set(`<div class="mf-copy-block"><code>${h(value)}</code>${button('Copy','data-copy')}<p class="mf-muted" role="status"></p></div>`);
  onClick(ctx,'[data-copy]',async()=>{try{if(!ctx.win.navigator.clipboard)throw new Error('Clipboard unavailable');await ctx.win.navigator.clipboard.writeText(value);if(!ctx.element.isConnected)return;ctx.q('[role=status]').textContent='Copied';ctx.emit('copy',{value});}catch{if(!ctx.element.isConnected)return;ctx.q('[role=status]').textContent='Clipboard unavailable. Select the text and copy manually.';}});
}
function segmented(ctx,o) {
  const labels=stringList(o.items,['List','Grid','Focus']);
  ctx.set(`<fieldset class="mf-segment"><legend>${t(o.label,'Display mode')}</legend><div>${labels.map((l,i)=>`<label><input type="radio" name="${ctx.uid}-segment" value="${i}" ${i===0?'checked':''}><span>${h(l)}</span></label>`).join('')}</div><p role="status">${h(labels[0])} selected</p></fieldset>`);
  ctx.listen(ctx.q('fieldset'),'change',e=>{if(e.target.type!=='radio')return;const index=Number(e.target.value);ctx.q('[role=status]').textContent=labels[index]+' selected';ctx.emit('change',{value:labels[index],index});});
}
function toggle(ctx,o) {
  ctx.set(`<label class="mf-switch"><span><strong>${t(o.label,'Reduce decoration')}</strong><span>${t(o.text,'Change a visual preference without hiding content.')}</span></span><input type="checkbox" role="switch" ${o.checked?'checked':''}><i aria-hidden="true"></i></label><p role="status" class="mf-muted">Setting is ${o.checked?'on':'off'}</p>`);
  ctx.listen(ctx.q('input'),'change',e=>{ctx.q('[role=status]').textContent='Setting is '+(e.target.checked?'on':'off');ctx.emit('change',{value:e.target.checked});});
}
function tooltip(ctx,o) {
  ctx.set(`<div class="mf-tooltip-wrap"><button class="mf-btn" type="button" aria-describedby="${ctx.uid}-tip">${t(o.label,'What is this?')}</button><span role="tooltip" id="${ctx.uid}-tip" class="mf-tooltip" hidden>${t(o.text,'A short explanation available on hover or keyboard focus.')}</span></div>`);
  const trigger=ctx.q('button'),tip=ctx.q('[role=tooltip]');
  const open=()=>{tip.hidden=false;entrance(ctx,tip);};
  const close=()=>{tip.hidden=true;};
  let pointer=false,focused=false,dismissed=false;
  const sync=()=>{if((pointer||focused)&&!dismissed)open();else close();};
  ctx.listen(ctx.element,'pointerenter',()=>{pointer=true;dismissed=false;sync();});
  ctx.listen(ctx.element,'pointerleave',()=>{pointer=false;sync();});
  ctx.listen(trigger,'focus',()=>{focused=true;dismissed=false;sync();});
  ctx.listen(trigger,'blur',()=>{focused=false;sync();});
  ctx.listen(trigger,'click',()=>{dismissed=!tip.hidden;if(!dismissed){tip.hidden=false;entrance(ctx,tip);}else close();});
  ctx.listen(trigger,'keydown',e=>{if(e.key==='Escape'){dismissed=true;close();}});
}
function toast(ctx,o) {
  ctx.set(`<div class="mf-toast-demo">${button(o.label??'Show notification','data-show')}<div class="mf-toasts"></div><p class="mf-sr-only" role="status"></p></div>`);
  let id=0;
  const wrap=ctx.q('.mf-toasts');
  ctx.listen(wrap,'click',event=>{const close=event.target.closest('button');if(!close)return;close.closest('.mf-toast').remove();ctx.q('[data-show]').focus();ctx.emit('dismiss');});
  onClick(ctx,'[data-show]',()=>{if(wrap.children.length>=3)wrap.firstElementChild.remove();const toast=ctx.doc.createElement('div');toast.className='mf-toast';toast.innerHTML=`<span aria-hidden="true">OK</span><span>${t(o.text,'Changes saved locally.')}</span><button type="button" aria-label="Dismiss notification ${++id}">x</button>`;wrap.append(toast);ctx.q('[role=status]').textContent=String(o.text??'Changes saved locally.');entrance(ctx,toast);ctx.emit('show');});
}
function favorite(ctx,o) {
  ctx.set(`<div class="mf-center"><button type="button" class="mf-btn mf-favorite" aria-pressed="${Boolean(o.selected)}"><span aria-hidden="true">${o.selected?'+':'-'}</span> <span>${t(o.label??'Save to collection','Save')}</span></button></div>`);
  const btn=ctx.q('button'),icon=ctx.q('[aria-hidden=true]');
  ctx.listen(btn,'click',()=>{const pressed=btn.getAttribute('aria-pressed')!=='true';btn.setAttribute('aria-pressed',String(pressed));icon.textContent=pressed?'+':'-';ctx.animate(icon,[{transform:'scale(.7)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:260});ctx.emit('change',{value:pressed});});
}
function quantity(ctx,o) {
  const max=Number.isInteger(o.max)?Math.max(0,o.max):12;let value=Number.isFinite(Number(o.value))?clamp(Math.round(Number(o.value)),0,max):Math.min(1,max);
  ctx.set(`<div class="mf-quantity"><span>${t(o.label,'Quantity')}</span><div>${button('−','data-delta="-1" aria-label="Decrease quantity"')}<output aria-live="polite">${value}</output>${button('+','data-delta="1" aria-label="Increase quantity"')}</div></div>`);
  function update(emit=false){ctx.q('output').value=String(value);ctx.q('[data-delta="-1"]').disabled=value<=0;ctx.q('[data-delta="1"]').disabled=value>=max;if(emit)ctx.emit('change',{value});}
  onClick(ctx,'[data-delta]',(_,el)=>{value=clamp(value+Number(el.dataset.delta),0,max);update(true);});update();
}
export const interactions=[
 ['magnetic-button','Magnetic button','Subtle bounded attraction, normal keyboard and touch activation.',magnetic],
 ['ripple-button','Ripple feedback','Pointer or keyboard-origin press feedback with auto cleanup.',ripple],
 ['copy-button','Copy command','Clipboard API with honest failure message.',copy],
 ['segmented-control','Segmented input','Semantic radio group and live current choice.',segmented],
 ['toggle-switch','Preference switch','Native checkbox switch with real state and callback.',toggle],
 ['tooltip','Accessible tooltip','Hover, focus, touch toggle and Escape dismissal.',tooltip],
 ['toast-stack','Toast stack','Dismissible announcements with bounded stack and focus restoration.',toast],
 ['favorite-button','Favorite toggle','Pressed state, icon feedback and callback.',favorite],
 ['quantity-stepper','Quantity stepper','Bounded numeric input using labeled controls.',quantity],
].map(([id,name,description,mount])=>({id,name,description,category:'Micro-interactions',mount}));
