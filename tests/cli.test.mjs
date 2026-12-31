import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runCLI, hashSkill, catalog, findProject } from '../lib/cli.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'motionforge-cli-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const cwd = path.join(root, 'project');
  const home = path.join(root, 'home');
  const packageRoot = path.join(root, 'package');
  for (const directory of [cwd, home, packageRoot]) fs.mkdirSync(directory);
  const skills = ['motionforge-alpha', 'motionforge-beta'];
  for (const name of skills) {
    fs.mkdirSync(path.join(packageRoot, 'skills', name, 'references'), { recursive: true });
    fs.writeFileSync(path.join(packageRoot, 'skills', name, 'SKILL.md'), `---\nname: ${name}\ndescription: Use this implementation to test ${name}.\n---\n# Guide\n`);
    fs.writeFileSync(path.join(packageRoot, 'skills', name, 'references', 'guide.md'), 'Reference v1\n');
  }
  fs.writeFileSync(path.join(packageRoot, 'package.json'), JSON.stringify({ version: '0.0.1' }));
  fs.writeFileSync(path.join(cwd, 'package.json'), JSON.stringify({ dependencies: { next: '1', react: '1', gsap: '1' } }));
  const outputs = [];
  const run = async (...args) => {
    outputs.length = 0;
    return runCLI([...args, '--json'], { cwd, home, packageRoot, stdout: value => outputs.push(value) });
  };
  const data = () => JSON.parse(outputs.at(-1));
  const claude = path.join(cwd, '.claude');
  const codex = path.join(cwd, '.agents');
  const skill = (agent, name, rel = '') => path.join(agent, 'skills', name, rel);
  const manifest = agent => JSON.parse(fs.readFileSync(path.join(agent, '.motionforge-skills.json'), 'utf8'));
  return { cwd, home, packageRoot, skills, run, data, claude, codex, skill, manifest, root };
}

test('init detects Next.js and preserves configuration on repeat', async t => {
  const f = fixture(t);
  assert.equal(await f.run('init', '--target', 'codex'), 0);
  const result = f.data();
  assert.equal(result.detected.framework, 'next');
  assert.deepEqual(result.detected.tooling, ['gsap']);
  assert.equal(result.config.target, 'codex');
  assert.equal(fs.existsSync(f.codex), false);
  assert.equal(await f.run('init', '--target', 'both'), 0);
  assert.equal(f.data().created, false);
  assert.equal(f.data().config.target, 'codex');
  await f.run('install');
  assert.equal(fs.existsSync(f.skill(f.codex, f.skills[0], 'SKILL.md')), true);
  assert.equal(fs.existsSync(f.claude), false);
});

test('install both targets, list hashes, and repeat idempotently', async t => {
  const f = fixture(t);
  assert.equal(await f.run('install', '--target', 'both'), 0);
  assert.equal(f.data().changes.length, 4);
  for (const agent of [f.claude, f.codex]) {
    for (const name of f.skills) {
      assert.equal(hashSkill(f.skill(agent, name)), hashSkill(path.join(f.packageRoot, 'skills', name)));
      assert.equal(f.manifest(agent).skills[name].version, '0.0.1');
    }
  }
  await f.run('install', '--target', 'both');
  assert.deepEqual(f.data().changes, []);
  await f.run('list');
  assert.equal(f.data().target, 'both');
  assert.equal(f.data().installed.flatMap(item => item.skills).filter(item => item.status === 'installed').length, 4);
});

test('add selected skills, update from new package bytes, remove managed files only', async t => {
  const f = fixture(t);
  const [alpha, beta] = f.skills;
  await f.run('add', alpha);
  assert.equal(fs.existsSync(f.skill(f.claude, beta)), false);
  fs.mkdirSync(f.skill(f.claude, 'personal'));
  fs.writeFileSync(f.skill(f.claude, 'personal', 'SKILL.md'), 'private content');
  fs.writeFileSync(path.join(f.packageRoot, 'skills', alpha, 'references', 'guide.md'), 'Reference v2\n');
  fs.writeFileSync(path.join(f.packageRoot, 'package.json'), JSON.stringify({ version: '0.0.2' }));
  await f.run('list');
  assert.equal(f.data().installed[0].skills.find(item => item.name === alpha).status, 'outdated');
  assert.equal(f.data().installed[0].skills.find(item => item.name === 'personal').status, 'unmanaged');
  await f.run('update');
  assert.equal(f.data().changes[0].action, 'updated');
  assert.equal(fs.readFileSync(f.skill(f.claude, alpha, 'references/guide.md'), 'utf8'), 'Reference v2\n');
  assert.equal(f.manifest(f.claude).skills[alpha].version, '0.0.2');
  await f.run('remove', '--all');
  assert.equal(fs.existsSync(f.skill(f.claude, alpha)), false);
  assert.equal(fs.readFileSync(f.skill(f.claude, 'personal', 'SKILL.md'), 'utf8'), 'private content');
  await assert.rejects(f.run('remove', 'personal'), /unmanaged/);
});

test('unmanaged collision aborts all writes across both agents', async t => {
  const f = fixture(t);
  fs.mkdirSync(f.skill(f.codex, f.skills[1]), { recursive: true });
  fs.writeFileSync(f.skill(f.codex, f.skills[1], 'SKILL.md'), 'user edits');
  await assert.rejects(f.run('install', '--target', 'both'), /unmanaged/);
  assert.equal(fs.existsSync(f.claude), false);
  assert.equal(fs.existsSync(f.skill(f.codex, f.skills[0])), false);
  assert.equal(fs.readFileSync(f.skill(f.codex, f.skills[1], 'SKILL.md'), 'utf8'), 'user edits');
});

test('modified skill blocks install/update/remove and doctor reports actual state', async t => {
  const f = fixture(t);
  const [alpha] = f.skills;
  await f.run('install');
  const edited = f.skill(f.claude, alpha, 'SKILL.md');
  fs.appendFileSync(edited, '\nuser change');
  const before = fs.readFileSync(edited, 'utf8');
  const receipt = fs.readFileSync(path.join(f.claude, '.motionforge-skills.json'), 'utf8');
  await assert.rejects(f.run('install'), /modified/);
  await assert.rejects(f.run('update'), /modified/);
  await assert.rejects(f.run('remove', '--all'), /modified/);
  assert.equal(fs.readFileSync(edited, 'utf8'), before);
  assert.equal(fs.readFileSync(path.join(f.claude, '.motionforge-skills.json'), 'utf8'), receipt);
  assert.equal(await f.run('doctor'), 1);
  assert.equal(f.data().findings.find(item => item.skill === alpha).status, 'modified');
});

test('missing managed skill is recoverable; remove requires explicit names or --all', async t => {
  const f = fixture(t);
  const [alpha] = f.skills;
  await f.run('install');
  await assert.rejects(f.run('remove'), /requires skill/);
  fs.rmSync(f.skill(f.claude, alpha), { recursive: true });
  assert.equal(await f.run('doctor'), 1);
  assert.equal(f.data().findings.find(item => item.skill === alpha).status, 'missing');
  await f.run('update', alpha);
  assert.equal(await f.run('doctor'), 0);
  await f.run('remove', alpha);
  assert.equal(fs.existsSync(f.skill(f.claude, alpha)), false);
});

test('user scope uses home, never project locations or settings', async t => {
  const f = fixture(t);
  fs.mkdirSync(path.join(f.home, '.claude'));
  const settings = path.join(f.home, '.claude', 'settings.json');
  fs.writeFileSync(settings, '{"mySetting":true}\n');
  await f.run('install', '--target', 'both', '--scope', 'user');
  assert.equal(fs.existsSync(path.join(f.home, '.claude', 'skills', f.skills[0], 'SKILL.md')), true);
  assert.equal(fs.existsSync(path.join(f.home, '.agents', 'skills', f.skills[0], 'SKILL.md')), true);
  assert.equal(fs.readFileSync(settings, 'utf8'), '{"mySetting":true}\n');
  assert.equal(fs.existsSync(f.claude), false);
});

test('unknown names, unsafe paths, malformed manifests and invalid options fail closed', async t => {
  const f = fixture(t);
  await assert.rejects(f.run('install', '../outside'), /Invalid skill name/);
  await assert.rejects(f.run('add', 'nonexistent'), /Unknown bundled skill/);
  await assert.rejects(f.run('install', '--target', 'unknown'), /Invalid --target/);
  await assert.rejects(f.run('install', '--scope', 'unknown'), /Invalid --scope/);
  await assert.rejects(f.run('list', '--bogus'), /Unknown option/);
  fs.mkdirSync(f.claude);
  const data = path.join(f.claude, '.motionforge-skills.json');
  fs.writeFileSync(data, '{malformed');
  await assert.rejects(f.run('install'), /Invalid JSON/);
  assert.equal(fs.readFileSync(data, 'utf8'), '{malformed');
});

test('locks and symlink paths prevent accidental writes (junction on Windows)', async t => {
  const f = fixture(t);
  fs.mkdirSync(f.claude);
  const lock = path.join(f.claude, '.motionforge-skills.lock');
  fs.writeFileSync(lock, 'existing lock');
  await assert.rejects(f.run('install'), /Installation lock exists/);
  assert.equal(fs.readFileSync(lock, 'utf8'), 'existing lock');
  fs.unlinkSync(lock);
  const outside = path.join(f.root, 'outside');
  fs.mkdirSync(outside);
  fs.symlinkSync(outside, path.join(f.claude, 'skills'), process.platform === 'win32' ? 'junction' : 'dir');
  await assert.rejects(f.run('install'), /Expected a real directory/);
  assert.deepEqual(fs.readdirSync(outside), []);
});

test('doctor catalog checks directory and frontmatter identity', async t => {
  const f = fixture(t);
  assert.equal(catalog(f.packageRoot).size, 2);
  fs.writeFileSync(path.join(f.packageRoot, 'skills', f.skills[0], 'SKILL.md'), '---\nname: other\ndescription: x\n---\n');
  assert.throws(() => catalog(f.packageRoot), /name must equal/);
});

test('project discovery starts at nearest package; explicit cwd selects exact folder', async t => {
  const f = fixture(t);
  const nested = path.join(f.cwd, 'src', 'components');
  fs.mkdirSync(nested, { recursive: true });
  assert.equal(findProject(nested), fs.realpathSync(f.cwd));
  await f.run('install', '--cwd', nested);
  assert.equal(fs.existsSync(path.join(nested, '.claude', 'skills', f.skills[0], 'SKILL.md')), true);
  assert.equal(fs.existsSync(f.claude), false);
});

test('audit delegates arguments and returns failing audit status', async t => {
  const f = fixture(t);
  const outputs = [];
  const options = { cwd: f.cwd, home: f.home, packageRoot: f.packageRoot, stdout: value => outputs.push(value), audit: async input => ({ ok: false, checked: input }) };
  assert.equal(await runCLI(['audit', 'https://example.test', '--baseline-dir', 'baselines', '--update-baseline', '--json'], options), 1);
  const data = JSON.parse(outputs[0]);
  assert.equal(data.checked.url, 'https://example.test');
  assert.equal(data.checked.cwd, fs.realpathSync(f.cwd));
  assert.equal(data.checked.baselineDir, 'baselines');
  assert.equal(data.checked.updateBaseline, true);
  await assert.rejects(runCLI(['audit', 'file:///tmp/a'], options), /HTTP/);
  await assert.rejects(runCLI(['audit', '--update-baseline'], options), /requires --baseline-dir/);
});

test('CLI subprocess entry point emits real list/help/version and exit status', t => {
  const f = fixture(t);
  const entry = fileURLToPath(new URL('../bin/motionforge.mjs', import.meta.url));
  const invoke = (...args) => spawnSync(process.execPath, [entry, ...args], { cwd: f.cwd, encoding: 'utf8' });
  assert.match(invoke('--help').stdout, /motionforge <command>/i);
  assert.match(invoke('--version').stdout, /\d+\.\d+\.\d+/);
  const listing = invoke('list', '--json');
  assert.equal(listing.status, 0, listing.stderr);
  assert.ok(JSON.parse(listing.stdout).bundled >= 1);
  const bad = invoke('remove');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /requires skill/);
});
