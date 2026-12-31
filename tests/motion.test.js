import test from 'node:test';
import assert from 'node:assert/strict';
import {mountMotion} from '../src/index.js';
test('reduced motion avoids animation',()=>{const cleanup=mountMotion({root:{},gsap:{},reduced:true});cleanup();});
test('scoped reveal and idempotent cleanup',()=>{let calls=0,reverts=0;const root={querySelectorAll:()=>[{}]};const gsap={context(fn){fn();return {revert(){reverts++}}},from(){calls++}};const cleanup=mountMotion({root,gsap,reduced:false});cleanup();cleanup();assert.equal(calls,1);assert.equal(reverts,1);});
test('invalid inputs rejected',()=>assert.throws(()=>mountMotion({}),TypeError));

test('Lenis loop uses ms, syncs ScrollTrigger and cleans resources', () => {
  const events = [];
  let ticker;
  class Lenis {
    constructor(options) { assert.equal(options.autoRaf,false); }
    on(name, listener) { this.listener = listener; assert.equal(name,'scroll'); events.push('on'); }
    off(name, listener) { assert.equal(listener,this.listener); events.push('off'); }
    raf(ms) { assert.equal(ms,1200); this.listener(); events.push('raf'); }
    destroy() { events.push('destroy'); }
  }
  const ScrollTrigger = { update(){events.push('update')} };
  const gsap = {registerPlugin(p){assert.equal(p,ScrollTrigger)},context(fn){fn();return {revert(){events.push('revert')}}},from(){},ticker:{add(fn){ticker=fn},remove(fn){assert.equal(fn,ticker);events.push('remove')}}};
  const cleanup = mountMotion({root:{querySelectorAll:()=>[]},gsap,ScrollTrigger,Lenis,reduced:false});
  ticker(1.2); cleanup(); cleanup();
  assert.deepEqual(events,['on','update','raf','remove','off','destroy','revert']);
});
test('borrowed controller keeps own loop and lifetime', () => {
  const events=[];
  const lenis={on(){events.push('on')},off(){events.push('off')},destroy(){throw Error('must not destroy')}};
  const cleanup=mountMotion({root:{querySelectorAll:()=>[]},gsap:{context(fn){fn();return {revert(){events.push('revert')}}}},lenis,reduced:false});
  cleanup();
  assert.deepEqual(events,['on','off','revert']);
});
