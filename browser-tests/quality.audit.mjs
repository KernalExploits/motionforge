import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { runAudit } from '../lib/audit.mjs';
const workspace = async t => { const cwd=await mkdtemp(join(tmpdir(),'mf-audit-'));t.after(()=>rm(cwd,{recursive:true,force:true}));return cwd; };

test('browser audit catches real issues and verified explicit interaction, then visual regression', {timeout:120000}, async t=>{
 const cwd=await workspace(t);let html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Fixture</title><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main><h1>Fixture</h1><button id="toggle" aria-controls="panel" aria-expanded="false">Toggle</button><div id="panel" hidden>Details</div></main><script>document.querySelector("#toggle").addEventListener("click",e=>{const p=document.querySelector("#panel");p.hidden=!p.hidden;e.currentTarget.setAttribute("aria-expanded",String(!p.hidden))})</script></body></html>';
 const server=createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end(html);});await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const options={cwd,url:`http://127.0.0.1:${server.address().port}`,observeMs:250,viewports:[{name:'mobile',width:390,height:844}],outputDir:join(cwd,'screenshots'),baselineDir:join(cwd,'baselines'),interactions:[{name:'open',selector:'#toggle',action:'click',expect:{selector:'#panel',visible:true,text:'Details'}},{name:'close',selector:'#toggle',action:'click',expect:{selector:'#panel',visible:false}}],interactionCycles:2};
 const baseline=await runAudit({...options,updateBaseline:true});assert.equal(baseline.browserStatus,'completed',JSON.stringify(baseline.findings));assert.equal(baseline.ok,true,JSON.stringify(baseline.findings));assert.equal(baseline.browserChecks[0].interactionChecks.results.length,4);assert.ok(baseline.browserChecks[0].interactionChecks.results.every(r=>r.passed));assert.equal(baseline.browserChecks[0].visual.status,'baseline-written');
 const same=await runAudit(options);assert.equal(same.browserChecks[0].visual.status,'matched');
 const conflicting=await runAudit({...options,outputDir:options.baselineDir});assert.equal(conflicting.ok,false);assert.match(conflicting.findings.find(f=>f.id==='browser-check-failed').evidence.message,/separate output and baseline/);
 html=html.replace('<main>','<main style="width:900px;background:orange;height:700px"><a href="#missing">Missing</a><img src="data:image/png;not-valid"><button></button>').replace('</body>','<script>console.error("probe error");</script></body>');
 const bad=await runAudit(options);assert.equal(bad.browserStatus,'completed',JSON.stringify(bad.findings));assert.equal(bad.ok,false);for(const id of ['horizontal-overflow','missing-fragment-target','browser-errors','axe-button-name','visual-baseline-different'])assert.ok(bad.findings.some(f=>f.id===id),JSON.stringify(bad.findings));
});
