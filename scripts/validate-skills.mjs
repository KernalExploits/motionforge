import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const root = path.resolve('skills');
const dirs = (await fs.readdir(root,{withFileTypes:true})).filter(x=>x.isDirectory());
assert.ok(dirs.length>=20, 'At least 20 standalone skills required');
for(const dir of dirs){
  const base = path.join(root,dir.name);
  const raw = await fs.readFile(path.join(base,'SKILL.md'),'utf8');
  const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\s*\n/);
  assert.ok(front, `${dir.name}: missing YAML frontmatter`);
  assert.match(dir.name,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(dir.name.length<=64, `${dir.name}: name too long`);
  const read = key=>front[1].match(new RegExp(`^${key}:\\s*(.+)$`,'m'))?.[1].trim().replace(/^['"]|['"]$/g,'');
  assert.equal(read('name'), dir.name, `${dir.name}: frontmatter name must match directory`);
  const desc=read('description');
  assert.ok(desc && desc.length<=1024,`${dir.name}: missing or invalid description`);
  const bodies = raw.slice(front[0].length);
  assert.ok(bodies.trim().length>200, `${dir.name}: instructions too short`);
  assert.match(bodies,/validat|verif|test|check/i, `${dir.name}: missing validation guidance`);
  for(const match of bodies.matchAll(/\]\(([^)]+)\)/g)){
    const ref=match[1];
    if(!/^(https?:|#|mailto:)/.test(ref)) await fs.access(path.join(base,ref.split('#')[0]));
  }
}
const plugin=JSON.parse(await fs.readFile('.claude-plugin/plugin.json','utf8'));
assert.equal(plugin.name,'motionforge');
console.log(`Validated ${dirs.length} skill directories and plugin manifest`);
