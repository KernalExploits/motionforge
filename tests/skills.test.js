import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repo = fileURLToPath(new URL('../', import.meta.url));
const dir = path.join(repo,'skills');
const names = (await fs.readdir(dir,{withFileTypes:true})).filter(x=>x.isDirectory()).map(x=>x.name);
test('Each skill has its own valid discovery metadata, license, recipe, and standalone assets', async()=>{
  assert.equal(names.length,21);
  for(const name of names){
    const p=path.join(dir,name);
    const md=await fs.readFile(path.join(p,'SKILL.md'),'utf8');
    assert.match(md,new RegExp('^---\\nname: '+name+'\\n'));
    assert.match(md,/description: .+/);
    assert.match(md,/license: MIT/);
    assert.match(md,/## Verify/);
    const license=await fs.readFile(path.join(p,'LICENSE'),'utf8');
    assert.match(license,/MIT License/);
    for(const f of ['SKILL.md','references/recipe.md']){
      const content=await fs.readFile(path.join(p,f),'utf8');
      for(const match of content.matchAll(/\]\(([^)]+)\)/g)){
        if(!/^(?:https?:|#)/.test(match[1])) await fs.access(path.resolve(path.dirname(path.join(p,f)),match[1]));
      }
    }
    const assets=await fs.readdir(path.join(p,'assets'));
    assert.ok(assets.length, name+' has no assets');
    for(const asset of assets.filter(a=>a.endsWith('.mjs'))){
      const check=spawnSync(process.execPath,['--check',path.join(p,'assets',asset)],{encoding:'utf8'});
      assert.equal(check.status,0,check.stderr);
    }
  }
});
test('Claude plugin manifest and marketplace reference correct root, version, discovery layout', async()=>{
  const plugin=JSON.parse(await fs.readFile(path.join(repo,'.claude-plugin/plugin.json'),'utf8'));
  const market=JSON.parse(await fs.readFile(path.join(repo,'.claude-plugin/marketplace.json'),'utf8'));
  const pkg=JSON.parse(await fs.readFile(path.join(repo,'package.json'),'utf8'));
  assert.equal(plugin.name,'motionforge');
  assert.equal(plugin.version,pkg.version);
  assert.equal(market.plugins[0].name,plugin.name);
  assert.equal(market.plugins[0].version,pkg.version);
  assert.equal(path.resolve(repo,market.plugins[0].source),path.resolve(repo));
});
test('static verification detects missing files, wrong base paths and escaping references', async()=>{
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'mf-static-'));
  try{
    await fs.mkdir(path.join(tmp,'assets'));
    await fs.writeFile(path.join(tmp,'assets','app.js'),'console.log("ok")');
    await fs.writeFile(path.join(tmp,'assets','theme.css'),'body{}');
    const run=()=>spawnSync(process.execPath,[path.join(dir,'motionforge-production-deployment/assets/verify-static.mjs'),tmp,'/motionforge/'],{encoding:'utf8'});
    await fs.writeFile(path.join(tmp,'index.html'),'<script src="/motionforge/assets/app.js"></script><link href="assets/theme.css" rel="stylesheet"><script src="https://example.org/app.js"></script>');
    const good=run();
    assert.equal(good.status,0,good.stderr);
    assert.deepEqual(JSON.parse(good.stdout),{checked:3,failures:[]});
    await fs.writeFile(path.join(tmp,'index.html'),'<script src="/assets/wrong.js"></script><script src="../out.js"></script><link rel="stylesheet" href="assets/missing.css">');
    const bad=run();
    assert.equal(bad.status,1,bad.stderr);
    assert.equal(JSON.parse(bad.stdout).failures.length,3);
  }finally{await fs.rm(tmp,{recursive:true,force:true});}
});
