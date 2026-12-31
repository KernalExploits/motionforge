import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runAudit, maxLayoutShiftWindow } from '../lib/audit.mjs';
const workspace = async t => { const cwd=await mkdtemp(join(tmpdir(),'mf-audit-'));t.after(()=>rm(cwd,{recursive:true,force:true}));return cwd; };

test('source-only audit gives actual dependency, asset and design telemetry',async t=>{
 const cwd=await workspace(t);await writeFile(join(cwd,'package.json'),JSON.stringify({dependencies:{gsap:'1',motion:'1'}}));await mkdir(join(cwd,'src'));await writeFile(join(cwd,'src','app.css'),'p{transition: all 1s;'+ 'background:linear-gradient(red, blue);'.repeat(12)+'}');await mkdir(join(cwd,'dist'));await writeFile(join(cwd,'dist','a.js'),'123456');
 const r=await runAudit({cwd,dependencyBudget:1,assetBudgetBytes:5});assert.equal(r.ok,true);assert.equal(r.browserStatus,'not-requested');assert.equal(r.sourceChecks.directProductionDependencies,2);assert.equal(r.sourceChecks.buildAssetBytes,6);assert.equal(r.sourceChecks.heuristicCounts.gradients,12);for(const id of ['dependency-budget','animation-library-overlap','transition-all','visual-style-review','build-asset-budget'])assert.ok(r.findings.some(f=>f.id===id),id);
});
test('invalid package JSON fails audit, browser checks remain explicitly missing',async t=>{
 const cwd=await workspace(t);await writeFile(join(cwd,'package.json'),'not JSON');const r=await runAudit({cwd});assert.equal(r.ok,false);assert.ok(r.findings.some(f=>f.id==='invalid-package-json'));assert.equal(r.browserStatus,'not-requested');
});
test('layout shift windows account for one-second gaps and max five-second session',()=>{
 assert.ok(Math.abs(maxLayoutShiftWindow([{t:0,v:.04},{t:800,v:.04},{t:1900,v:.1},{t:2100,v:.02}])-.12)<1e-9);assert.equal(maxLayoutShiftWindow([]),0);assert.equal(maxLayoutShiftWindow([{t:20,v:1},{t:1020,v:1},{t:2020,v:1},{t:3020,v:1},{t:4020,v:1},{t:5020,v:1},{t:6020,v:1}]),6);
});
test('invalid URL is an explicit error, never a valid browser report',async t=>{
 const cwd=await workspace(t);const r=await runAudit({cwd,url:'file:///etc/passwd'});assert.equal(r.ok,false);assert.equal(r.browserStatus,'unavailable');assert.equal(r.browserChecks.length,0);
});

