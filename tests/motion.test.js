import test from 'node:test';
import assert from 'node:assert/strict';
import {mountMotion} from '../src/index.js';
test('reduced motion avoids animation',()=>{const cleanup=mountMotion({root:{},gsap:{},reduced:true});cleanup();});
test('scoped reveal and idempotent cleanup',()=>{let calls=0,reverts=0;const root={querySelectorAll:()=>[{}]};const gsap={context(fn){fn();return {revert(){reverts++}}},from(){calls++}};const cleanup=mountMotion({root,gsap,reduced:false});cleanup();cleanup();assert.equal(calls,1);assert.equal(reverts,1);});
test('invalid inputs rejected',()=>assert.throws(()=>mountMotion({}),TypeError));
