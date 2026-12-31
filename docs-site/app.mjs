import {catalog, categories, mountComponent} from '../components/index.mjs';
const $=selector=>document.querySelector(selector);
const list=$('#component-list'), search=$('#search'),category=$('#category'),preview=$('#component-preview');
let selected=catalog.find(c=>c.id===new URLSearchParams(location.search).get('component'))??catalog[0];
let dispose=null,framework='vanilla', reduce=false;
const preference=matchMedia('(prefers-reduced-motion: reduce)');
for(const name of categories){const option=document.createElement('option');option.value=name;option.textContent=name;category.append(option);}
$('#catalog-total').textContent=catalog.length+' working components';
function queryList(){
  const needle=search.value.trim().toLowerCase();
  return catalog.filter(c=>(!category.value||c.category===category.value)&&(!needle||`${c.name} ${c.id} ${c.description}`.toLowerCase().includes(needle)));
}
function renderList(){
  const rows=queryList();list.replaceChildren();
  $('#results').textContent=rows.length+' components';
  if(!rows.length){const p=document.createElement('p');p.textContent='No components found.';list.append(p);return;}
  for(const c of rows){
    const b=document.createElement('button');b.type='button';b.textContent=c.name;b.dataset.id=c.id;
    if(c.id===selected.id)b.setAttribute('aria-current','true');list.append(b);
  }
}
function snippet(){
  $('#snippet').textContent=framework==='vanilla'?`import { mountComponent } from 'motionforge/components';
import 'motionforge/components/styles.css';

const dispose = mountComponent('${selected.id}', document.querySelector('#host'), {
  onAction(event) { console.log(event); }
});
// On route changes or unmount:
// dispose();`:`'use client';
import { MotionForgeComponent } from 'motionforge/components/react';
// Import the following CSS once in your app entry or root layout:
import 'motionforge/components/styles.css';

const options = { onAction(event) { console.log(event); } };
export default function Demo() {
  return <MotionForgeComponent id="${selected.id}" options={options} />;
}`;
}
function renderPreview(){
  dispose?.();preview.replaceChildren();
  $('#preview-name').textContent=selected.name;
  $('#preview-id').textContent=selected.id;
  $('#preview-category').textContent=selected.category;
  $('#preview-description').textContent=selected.description;
  $('#last-action').textContent='Interact with a control to inspect its event.';
  $('#copy-status').textContent='';
  dispose=mountComponent(selected.id,preview,{onAction(event){
    const {component,...payload}=event;
    $('#last-action').textContent=JSON.stringify(payload);
  }});
  snippet();
}
function show(id, updateURL=true){
  const component=catalog.find(c=>c.id===id); if(!component)return;
  selected=component;
  for(const node of list.querySelectorAll('[data-id]')){
    if(node.dataset.id===id)node.setAttribute('aria-current','true');
    else node.removeAttribute('aria-current');
  }
  renderPreview();
  if(updateURL){const url=new URL(location.href);url.searchParams.set('component',id);history.replaceState({},'',url);}
}
list.addEventListener('click',e=>{const node=e.target.closest('button[data-id]');if(node)show(node.dataset.id);});
search.addEventListener('input',renderList);category.addEventListener('change',renderList);
$('#reset').addEventListener('click',renderPreview);
function updatePreference(){
  document.documentElement.dataset.motion=reduce||preference.matches?'reduce':'normal';
  const btn=$('#reduce-motion');btn.setAttribute('aria-pressed',String(reduce||preference.matches));
  btn.textContent=preference.matches?'Reduced motion: system':`Reduce motion: ${reduce?'on':'off'}`;
  btn.disabled=preference.matches;
  renderPreview();
}
$('#reduce-motion').addEventListener('click',()=>{reduce=!reduce;updatePreference();});
preference.addEventListener('change',updatePreference);
for(const button of document.querySelectorAll('.code-mode')){
  button.addEventListener('click',()=>{framework=button.dataset.framework;document.querySelectorAll('.code-mode').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));snippet();});
}
$('#copy-snippet').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#snippet').textContent);$('#copy-status').textContent='Copied.';}catch{$('#copy-status').textContent='Clipboard unavailable. Select the code and copy manually.';}});
window.addEventListener('pagehide',()=>{dispose?.();dispose=null;});
window.addEventListener('pageshow',event=>{if(event.persisted)renderPreview();});
renderList();updatePreference();
