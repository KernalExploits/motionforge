import {button,itemText as t,onClick,clamp,entrance} from './runtime.mjs';
function spotlight(ctx,o) {
  ctx.set(`<div class="mf-spotlight"><p class="mf-kicker">${t(o.kicker,'LIGHT / STUDY')}</p><h3>${t(o.title,'An ambient surface.')}</h3><p>${t(o.text,'Move your pointer to reposition a decorative light.')}</p></div>`);
  const node=ctx.q('.mf-spotlight');
  ctx.listen(node,'pointermove',e=>{if(ctx.reduced()||e.pointerType==='touch')return;const r=node.getBoundingClientRect();node.style.setProperty('--x',(clamp((e.clientX-r.left)/r.width,0,1)*100)+'%');node.style.setProperty('--y',(clamp((e.clientY-r.top)/r.height,0,1)*100)+'%');});
  const reset=()=>{node.style.removeProperty('--x');node.style.removeProperty('--y');};ctx.listen(node,'pointerleave',reset);if(ctx.media)ctx.listen(ctx.media,'change',reset);
}
function orbit(ctx,o) {
  ctx.set(`<div class="mf-orbit"><canvas width="500" height="180" aria-hidden="true"></canvas><div><p class="mf-kicker">CANVAS / ORBIT</p><h3>${t(o.title,'A quiet constellation.')}</h3></div>${button('Play animation','data-motion-toggle aria-pressed="false"')}</div>`);
  const canvas=ctx.q('canvas'),control=ctx.q('button');let c;
  try{c=canvas.getContext('2d');}catch{}
  if(!c){control.disabled=true;control.textContent='Canvas unavailable';return;}
  let playing=false,frame=null,phase=0,last=0,inView=true;
  const draw=()=>{const w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);c.lineWidth=1.1;
    for(let i=0;i<5;i++){const a=phase+i*Math.PI*2/5,x=w*.54+Math.cos(a)*w*.27,y=h*.48+Math.sin(a)*h*.32;c.strokeStyle='#688b85';c.beginPath();c.moveTo(w*.54,h*.48);c.lineTo(x,y);c.stroke();c.fillStyle=i%2?'#b6d6b6':'#f1bc82';c.beginPath();c.arc(x,y,4+i*.6,0,Math.PI*2);c.fill();}
    c.strokeStyle='#42615d';c.beginPath();c.ellipse(w*.54,h*.48,w*.27,h*.32,0,0,Math.PI*2);c.stroke();};
  const tick=time=>{frame=null;if(!playing||ctx.reduced()||ctx.doc.hidden||!inView)return;phase+=(last?Math.min(40,time-last):0)*.0007;last=time;draw();frame=ctx.frame(tick);};
  const sync=()=>{if(frame!==null){ctx.cancelFrame(frame);frame=null;}last=0;if(playing&&!ctx.reduced()&&!ctx.doc.hidden&&inView)frame=ctx.frame(tick);control.setAttribute('aria-pressed',String(playing));control.textContent=playing?'Pause animation':'Play animation';control.disabled=ctx.reduced();if(control.disabled)control.textContent='Reduced motion enabled';};
  ctx.listen(control,'click',()=>{playing=!playing;sync();ctx.emit('motion',{value:playing});});
  ctx.listen(ctx.doc,'visibilitychange',sync);if(ctx.media)ctx.listen(ctx.media,'change',()=>{if(ctx.reduced())playing=false;sync();draw();});
  ctx.observer(ctx.element,entries=>{inView=Boolean(entries[0]?.isIntersecting);sync();});draw();sync();
}
function grid(ctx,o) {
  ctx.set(`<div class="mf-grid-background"><div class="mf-grid-art" aria-hidden="true"></div><div><p class="mf-kicker">GRID / SYSTEM</p><h3>${t(o.title,'Structure first.')}</h3>${button('Animate grid','aria-pressed="false" data-animate')}</div></div>`);
  let active=false,inView=true;const art=ctx.q('.mf-grid-art'),btn=ctx.q('button');
  const sync=()=>{art.classList.toggle('is-active',active&&!ctx.reduced()&&inView&&!ctx.doc.hidden);btn.setAttribute('aria-pressed',String(active));btn.textContent=active?'Pause grid':'Animate grid';btn.disabled=ctx.reduced();if(btn.disabled)btn.textContent='Reduced motion enabled';};
  ctx.listen(btn,'click',()=>{active=!active;sync();ctx.emit('motion',{value:active});});ctx.listen(ctx.doc,'visibilitychange',sync);ctx.observer(ctx.element,entries=>{inView=Boolean(entries[0]?.isIntersecting);sync();});if(ctx.media)ctx.listen(ctx.media,'change',()=>{if(ctx.reduced())active=false;sync();});sync();
}
function colorField(ctx,o) {
  ctx.set(`<div class="mf-color-field"><div class="mf-field-art" aria-hidden="true"><i></i><i></i><i></i></div><label for="${ctx.uid}-hue">${t(o.label,'Change accent hue')}</label><input id="${ctx.uid}-hue" type="range" min="0" max="360" value="160"><output>160°</output></div>`);
  const input=ctx.q('input');ctx.listen(input,'input',()=>{ctx.q('.mf-field-art').style.setProperty('--hue',input.value);ctx.q('output').value=input.value+'°';ctx.emit('hue',{value:Number(input.value)});});
}
export const backgrounds=[
 ['pointer-spotlight','Pointer spotlight','Decorative pointer-responsive light, stationary with reduced motion.',spotlight],
 ['canvas-orbit','Canvas orbit','Opt-in 2D animation pauses on hidden tab or viewport exit.',orbit],
 ['animated-grid','Animated grid','User-controlled CSS background motion with pause.',grid],
 ['color-field','Color field','Native input changes decorative field hue without affecting legibility.',colorField],
].map(([id,name,description,mount])=>({id,name,description,category:'Backgrounds',mount}));
