import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToString} from 'react-dom/server';
import {catalog} from '../components/index.mjs';
import {MotionForgeComponent} from '../components/react.mjs';
test('catalog imports without browser globals; IDs unique',()=>{
  assert.ok(catalog.length>=40);assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length);
});
test('React component exposes SSR-safe host',()=>{
  const result=renderToString(createElement(MotionForgeComponent,{id:'toggle-switch',className:'fixture','aria-label':'Example'}));
  assert.match(result,/class="fixture"/);assert.match(result,/aria-label="Example"/);assert.doesNotMatch(result,/mf-component/);
});
