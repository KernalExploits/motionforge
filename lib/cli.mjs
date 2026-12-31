import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const PACKAGE_ROOT = fileURLToPath(new URL('../', import.meta.url));
const CONFIG_NAME = '.motionforge.json';
const MANIFEST_NAME = '.motionforge-skills.json';
const LOCK_NAME = '.motionforge-skills.lock';
const NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const SHA = /^[0-9a-f]{64}$/;
const TARGETS = ['claude', 'codex', 'both'];
const SCOPES = ['project', 'user'];
const COMMANDS = ['init', 'install', 'list', 'add', 'update', 'doctor', 'audit', 'remove'];
const HELP = `MotionForge — install and maintain frontend engineering skills

Usage: motionforge <command> [skills...] [options]
  init                 Detect the project; create an install configuration (no installs)
  install [skills...]  Install all bundled skills, or just the listed names
  list                 Show bundled skills and installation/ownership status
  add <skills...>      Install selected bundled skills
  update [skills...]   Refresh installed, unmodified skills from this package version
  doctor               Validate bundled skills and inspect installed copies
  audit [url]          Run source checks and optionally browser checks
  remove <skills...>   Remove only managed, unmodified skills (or use --all)

Options:
  --cwd <directory>         Explicit project location (default: nearest project root)
  --target claude|codex|both  Agent selection (auto-detected, defaults to Claude)
  --scope project|user      Project-local (default) or home-directory installation
  --all                    Remove all managed skills (remove only)
  --json                   Print structured JSON results
  --help                   Show usage

Audit options:
  --output-dir <directory>  Location for audit artifacts
  --baseline-dir <directory>  Compare browser captures with baseline images
  --update-baseline        Store current captures as baselines (explicit opt-in)
`;

export function parseArgs(args) {
  const positionals = [], flags = {};
  const booleans = new Set(['json', 'help', 'all', 'version', 'update-baseline']);
  const values = new Set(['cwd', 'target', 'scope', 'output-dir', 'baseline-dir']);
  for (let i = 0; i < args.length; i++) {
    const argument = args[i];
    if (argument === '-h') { flags.help = true; continue; }
    if (!argument.startsWith('--')) { positionals.push(argument); continue; }
    const delimiter = argument.indexOf('=');
    const key = argument.slice(2, delimiter === -1 ? undefined : delimiter);
    if (Object.hasOwn(flags, key)) throw new Error(`Duplicate option --${key}`);
    if (booleans.has(key)) {
      if (delimiter !== -1) throw new Error(`--${key} takes no value`);
      flags[key] = true;
    } else if (values.has(key)) {
      const value = delimiter === -1 ? args[++i] : argument.slice(delimiter + 1);
      if (!value || value.startsWith('--')) throw new Error(`Missing value for --${key}`);
      flags[key] = value;
    } else throw new Error(`Unknown option --${key}`);
  }
  const [command, ...names] = positionals;
  if (flags.target && !TARGETS.includes(flags.target)) throw new Error('Invalid --target');
  if (flags.scope && !SCOPES.includes(flags.scope)) throw new Error('Invalid --scope');
  return { command, names, flags };
}

function stat(file) {
  try { return fs.lstatSync(file); }
  catch (error) { if (error.code === 'ENOENT') return undefined; throw error; }
}

function requireDirectory(file, optional = false) {
  const info = stat(file);
  if (!info && optional) return;
  if (!info?.isDirectory() || info.isSymbolicLink()) throw new Error(`Expected a real directory: ${file}`);
}

function readJSON(file, fallback) {
  const info = stat(file);
  if (!info) return fallback;
  if (!info.isFile() || info.isSymbolicLink()) throw new Error(`Refusing non-regular JSON file: ${file}`);
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { throw new Error(`Invalid JSON; leaving file unchanged: ${file}`); }
}

function writeJSON(file, data) {
  const temp = `${file}.${randomUUID()}.tmp`;
  try {
    fs.writeFileSync(temp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    fs.renameSync(temp, file);
  } finally {
    if (stat(temp)) fs.unlinkSync(temp);
  }
}

export function findProject(start) {
  const current = fs.realpathSync(path.resolve(start));
  requireDirectory(current);
  let dir = current;
  while (true) {
    if (stat(path.join(dir, 'package.json')) || stat(path.join(dir, '.git')) || stat(path.join(dir, CONFIG_NAME))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return current;
    dir = parent;
  }
}

export function detectProject(root) {
  const pkg = readJSON(path.join(root, 'package.json'), {});
  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) throw new Error('package.json must contain an object');
  const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  const has = name => Object.hasOwn(deps, name);
  const framework = has('next') ? 'next' : has('react') ? 'react' : has('vue') ? 'vue' : has('svelte') ? 'svelte' : 'vanilla';
  const tooling = ['vite', 'tailwindcss', 'gsap', 'lenis', 'motion', 'three', 'vanta', '@react-three/fiber', '@playwright/test', '@axe-core/playwright'].filter(has);
  const targets = [
    ...(stat(path.join(root, '.claude')) ? ['claude'] : []),
    ...(stat(path.join(root, '.agents')) || stat(path.join(root, '.codex')) ? ['codex'] : [])
  ];
  return { framework, tooling, suggestedTarget: targets.length === 2 ? 'both' : targets[0] || 'claude' };
}

function canonicalNames(names) {
  const result = [...new Set(names)];
  for (const name of result) if (!NAME.test(name) || name.length > 64) throw new Error(`Invalid skill name: ${name}`);
  return result.sort();
}

function collectTree(root, relative = '') {
  requireDirectory(root);
  const entries = fs.readdirSync(root, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  const result = [];
  for (const entry of entries) {
    const file = path.join(root, entry.name);
    const child = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isSymbolicLink()) throw new Error(`Symbolic links are not supported in skill files: ${file}`);
    if (entry.isDirectory()) {
      result.push({ name: child, type: 'directory', file });
      result.push(...collectTree(file, child));
    } else if (entry.isFile()) {
      result.push({ name: child, type: 'file', file });
    } else throw new Error(`Unsupported path inside skill: ${file}`);
  }
  return result;
}

export function hashSkill(root) {
  const hash = createHash('sha256');
  for (const entry of collectTree(root)) {
    const contents = entry.type === 'file' ? fs.readFileSync(entry.file) : Buffer.alloc(0);
    hash.update(JSON.stringify([entry.name, entry.type, contents.length]) + '\n').update(contents);
  }
  return hash.digest('hex');
}

function validateSkill(skillPath, name) {
  const skillFile = path.join(skillPath, 'SKILL.md');
  const info = stat(skillFile);
  if (!info?.isFile() || info.isSymbolicLink()) throw new Error(`Missing regular SKILL.md in ${name}`);
  const body = fs.readFileSync(skillFile, 'utf8').replace(/\r\n/g, '\n');
  const yaml = body.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)?.[1];
  if (!yaml) throw new Error(`Missing frontmatter in ${name}/SKILL.md`);
  const nameField = yaml.match(/^name:\s*(['"]?)([^\n'"]+)\1\s*$/m)?.[2]?.trim();
  if (nameField !== name) throw new Error(`Frontmatter name must equal directory name: ${name}`);
  const description = yaml.match(/^description:[ \t]*([^\n]*(?:\n[ \t]+[^\n]*)*)/m)?.[1]?.replace(/^\s*[>|][-+]?\s*/, '').trim().replace(/^(['"])([\s\S]*)\1$/, '$2');
  if (!description?.length || description.length > 1024) throw new Error(`Invalid description in ${name}/SKILL.md`);
  return description;
}

export function catalog(root = PACKAGE_ROOT) {
  const skills = path.join(root, 'skills');
  requireDirectory(skills);
  const result = new Map();
  for (const entry of fs.readdirSync(skills, { withFileTypes: true })) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
    const name = entry.name;
    canonicalNames([name]);
    const source = path.join(skills, name);
    requireDirectory(source);
    result.set(name, { name, source, description: validateSkill(source, name), hash: hashSkill(source) });
  }
  if (!result.size) throw new Error('No bundled skills found');
  return result;
}

function locations(root, home, target, scope) {
  const parent = scope === 'project' ? root : fs.realpathSync(home);
  const selected = target === 'both' ? ['claude', 'codex'] : [target];
  return selected.map(agent => {
    const dir = path.join(parent, agent === 'claude' ? '.claude' : '.agents');
    return { agent, dir, skillDir: path.join(dir, 'skills'), manifestPath: path.join(dir, MANIFEST_NAME) };
  });
}

function loadManifest(loc) {
  requireDirectory(loc.dir, true);
  requireDirectory(loc.skillDir, true);
  const data = readJSON(loc.manifestPath, { schema: 1, owner: 'motionforge', skills: {} });
  if (data?.schema !== 1 || data.owner !== 'motionforge' || typeof data.skills !== 'object' || data.skills === null || Array.isArray(data.skills)) {
    throw new Error(`Unrecognized ownership manifest; leaving untouched: ${loc.manifestPath}`);
  }
  for (const [name, record] of Object.entries(data.skills)) {
    canonicalNames([name]);
    if (!record || typeof record !== 'object' || !SHA.test(record.hash) || typeof record.version !== 'string') throw new Error(`Invalid record in ${loc.manifestPath}: ${name}`);
  }
  return data;
}

function stateOf(loc, name, record, source) {
  const file = path.join(loc.skillDir, name);
  if (!stat(file)) return record ? 'missing' : 'available';
  if (!record) return 'unmanaged';
  try {
    const currentHash = hashSkill(file);
    if (currentHash !== record.hash) return 'modified';
    return !source ? 'obsolete' : source.hash === record.hash ? 'installed' : 'outdated';
  } catch { return 'modified'; }
}

function installPlan(command, loc, names, bundled, version, allFlag) {
  const manifest = loadManifest(loc);
  const old = Object.entries(manifest.skills);
  const selected = names.length ? names : command === 'install' ? [...bundled.keys()] : command === 'update' || (command === 'remove' && allFlag) ? old.map(([name]) => name) : [];
  const changes = [];
  const next = { schema: 1, owner: 'motionforge', skills: Object.fromEntries(old) };
  for (const name of canonicalNames(selected)) {
    const source = bundled.get(name);
    const record = Object.hasOwn(manifest.skills, name) ? manifest.skills[name] : undefined;
    const state = stateOf(loc, name, record, source);
    if (command === 'remove') {
      if (!record) throw new Error(`Refusing to remove unmanaged skill "${name}" from ${loc.agent}`);
      if (state === 'modified') throw new Error(`Refusing to remove modified skill "${name}" from ${loc.agent}; move your edits aside first`);
      delete next.skills[name];
      changes.push({ name, action: 'removed', source: null, hadFile: state !== 'missing' });
    } else {
      if (!source) throw new Error(`Unknown bundled skill: ${name}`);
      if (command === 'update' && !record) throw new Error(`Not installed in ${loc.agent}: ${name}`);
      if (state === 'unmanaged' || state === 'modified') throw new Error(`Refusing to overwrite ${state} skill "${name}" in ${loc.agent}; your files were preserved`);
      if (state === 'installed') continue;
      Object.defineProperty(next.skills, name, { value: { hash: source.hash, version }, writable: true, enumerable: true, configurable: true });
      changes.push({ name, action: state === 'outdated' ? 'updated' : 'installed', source: source.source, expected: source.hash, hadFile: state === 'outdated' });
    }
  }
  return { loc, next, changes };
}

function copySkill(source, dest) {
  fs.mkdirSync(dest);
  for (const entry of collectTree(source)) {
    const newPath = path.join(dest, ...entry.name.split('/'));
    if (entry.type === 'directory') fs.mkdirSync(newPath);
    else fs.copyFileSync(entry.file, newPath, fs.constants.COPYFILE_EXCL);
  }
}

function sameState(loc, manifest) {
  return JSON.stringify(loadManifest(loc)) === JSON.stringify(manifest);
}

/** Transactional within process; lock cooperating CLI processes, never force-remove locks. */
function mutate(command, targets, names, bundled, version, all) {
  // Preflight all targets before creating directories or modifying any skill.
  for (const loc of targets) installPlan(command, loc, names, bundled, version, all);
  const locks = [], transactions = [], installed = [];
  try {
    for (const loc of targets) {
      fs.mkdirSync(loc.dir, { recursive: true });
      requireDirectory(loc.dir);
      const lock = path.join(loc.dir, LOCK_NAME);
      try {
        const fd = fs.openSync(lock, 'wx', 0o600);
        locks.push(lock);
        try { fs.writeFileSync(fd, String(process.pid) + '\n'); } finally { fs.closeSync(fd); }
      } catch (error) {
        if (error.code === 'EEXIST') throw new Error(`Installation lock exists at ${lock}; close any running MotionForge CLI, then inspect and remove stale lock manually`);
        throw error;
      }
    }
    for (const loc of targets) {
      const previous = loadManifest(loc);
      const { next, changes } = installPlan(command, loc, names, bundled, version, all);
      if (!changes.length) continue;
      fs.mkdirSync(loc.skillDir, { recursive: true });
      const workspace = fs.mkdtempSync(path.join(loc.dir, 'motionforge-stage-'));
      transactions.push({ loc, workspace, previous, manifestExisted: Boolean(stat(loc.manifestPath)), changes, journal: [], manifestWritten: false, preserve: false, next });
      for (const change of changes) {
        if (change.source) {
          const staged = path.join(workspace, 'new-' + change.name);
          copySkill(change.source, staged);
          if (hashSkill(staged) !== change.expected) throw new Error(`Bundled skill changed during install: ${change.name}`);
        }
      }
    }
    for (const tx of transactions) {
      if (!sameState(tx.loc, tx.previous)) throw new Error('Installation manifest changed during operation');
      for (const change of tx.changes) {
        const destination = path.join(tx.loc.skillDir, change.name);
        const backup = path.join(tx.workspace, 'old-' + change.name);
        const record = Object.hasOwn(tx.previous.skills, change.name) ? tx.previous.skills[change.name] : undefined;
        // Recheck before write to avoid overwriting edits made while the installer staged files.
        const current = stateOf(tx.loc, change.name, record, bundled.get(change.name));
        if ((change.hadFile && !['installed', 'outdated', 'obsolete'].includes(current)) || (!change.hadFile && !['available', 'missing'].includes(current))) throw new Error(`Skill changed during operation: ${change.name}`);
        const journal = { destination, backup, moved: false, placed: false };
        tx.journal.push(journal);
        if (change.hadFile) { fs.renameSync(destination, backup); journal.moved = true; }
        if (change.source) { fs.renameSync(path.join(tx.workspace, 'new-' + change.name), destination); journal.placed = true; }
        installed.push({ agent: tx.loc.agent, skill: change.name, action: change.action });
      }
      writeJSON(tx.loc.manifestPath, tx.next);
      tx.manifestWritten = true;
    }
    return installed;
  } catch (error) {
    const failures = [];
    for (const tx of [...transactions].reverse()) {
      try {
        for (const item of [...tx.journal].reverse()) {
          if (item.placed) fs.rmSync(item.destination, { recursive: true, force: true });
          if (item.moved) fs.renameSync(item.backup, item.destination);
        }
        if (tx.manifestWritten) {
          if (tx.manifestExisted) writeJSON(tx.loc.manifestPath, tx.previous);
          else fs.unlinkSync(tx.loc.manifestPath);
        }
      } catch (rollbackError) {
        tx.preserve = true;
        failures.push(`${tx.workspace}: ${rollbackError.message}`);
      }
    }
    if (failures.length) throw new Error(`${error.message}; rollback incomplete. Recover staged files at ${failures.join('; ')}`);
    throw error;
  } finally {
    for (const tx of transactions) if (!tx.preserve) fs.rmSync(tx.workspace, { recursive: true, force: true });
    for (const lock of locks) fs.unlinkSync(lock);
  }
}

function listSkills(targets, bundled) {
  return targets.map(loc => {
    const data = loadManifest(loc);
    const existing = stat(loc.skillDir) ? fs.readdirSync(loc.skillDir, { withFileTypes: true }).filter(entry => entry.isDirectory() || entry.isSymbolicLink()).map(entry => entry.name).filter(name => NAME.test(name) && name.length <= 64) : [];
    return {
      agent: loc.agent,
      path: loc.skillDir,
      skills: canonicalNames([...bundled.keys(), ...Object.keys(data.skills), ...existing]).map(name => ({
        name,
        status: stateOf(loc, name, Object.hasOwn(data.skills, name) ? data.skills[name] : undefined, bundled.get(name)),
        ...(bundled.has(name) ? { description: bundled.get(name).description } : {})
      }))
    };
  });
}

export async function runCLI(args, { cwd = process.cwd(), home = os.homedir(), packageRoot = PACKAGE_ROOT, stdout = console.log, audit } = {}) {
  const { command, names, flags } = parseArgs(args);
  const version = readJSON(path.join(packageRoot, 'package.json'), {}).version ?? 'unknown';
  if (flags.version) { stdout(version); return 0; }
  if (!command || flags.help) { stdout(HELP); return 0; }
  if (!COMMANDS.includes(command)) throw new Error(`Unknown command ${command}; run motionforge --help`);
  if (flags.all && command !== 'remove') throw new Error('--all is only for remove');
  if (command === 'remove' && flags.all && names.length) throw new Error('Use skill names or --all, not both');
  if (command !== 'audit' && (flags['output-dir'] || flags['baseline-dir'] || flags['update-baseline'])) throw new Error('Audit options require the audit command');
  if (['init', 'list', 'doctor'].includes(command) && names.length) throw new Error(`${command} does not accept skill names`);
  if (['remove', 'add'].includes(command) && !names.length && !flags.all) throw new Error(`${command} requires skill name(s)${command === 'remove' ? ' or --all' : ''}`);

  const root = flags.cwd ? fs.realpathSync(path.resolve(cwd, flags.cwd)) : findProject(cwd);
  requireDirectory(root);
  const cfgFile = path.join(root, CONFIG_NAME);
  const detected = detectProject(root);
  const existingConfig = stat(cfgFile);
  const config = readJSON(cfgFile, null);
  if (existingConfig && (!config || config.schema !== 1 || !TARGETS.includes(config.target) || !SCOPES.includes(config.scope))) throw new Error(`Invalid MotionForge config; leaving file unchanged: ${cfgFile}`);
  const target = flags.target || config?.target || detected.suggestedTarget;
  const scope = flags.scope || config?.scope || 'project';
  const print = (result, human) => stdout(flags.json ? JSON.stringify(result, null, 2) : human);

  if (command === 'audit') {
    if (names.length > 1) throw new Error('audit accepts at most one URL');
    if (names.length) {
      let url;
      try { url = new URL(names[0]); } catch { throw new Error('audit URL must be an HTTP(S) URL'); }
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('audit URL must be HTTP(S)');
    }
    if (flags['update-baseline'] && !flags['baseline-dir']) throw new Error('--update-baseline requires --baseline-dir');
    const runAudit = audit || (await import('./audit.mjs')).runAudit;
    const result = await runAudit({ url: names[0], cwd: root, outputDir: flags['output-dir'], baselineDir: flags['baseline-dir'], updateBaseline: flags['update-baseline'] });
    print(result, JSON.stringify(result, null, 2));
    return result.ok === false ? 1 : 0;
  }

  if (command === 'init') {
    if (stat(cfgFile)) {
      const result = { created: false, root, config, detected };
      print(result, `Configuration already exists at ${cfgFile}; left unchanged. Run motionforge install.`);
      return 0;
    }
    const created = { schema: 1, target, scope };
    fs.writeFileSync(cfgFile, JSON.stringify(created, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    print({ created: true, root, config: created, detected }, `Detected ${detected.framework}; created ${cfgFile}. Run motionforge install.`);
    return 0;
  }

  const bundled = catalog(packageRoot);
  const targets = locations(root, home, target, scope);
  if (command === 'doctor' || command === 'list') {
    const installed = listSkills(targets, bundled);
    const lines = installed.flatMap(item => [`${item.agent} — ${item.path}`, ...item.skills.map(skill => `  ${skill.name.padEnd(34)} ${skill.status}`)]);
    const findings = installed.flatMap(item => item.skills.filter(skill => ['modified', 'missing', 'outdated', 'obsolete'].includes(skill.status)).map(skill => ({ agent: item.agent, skill: skill.name, status: skill.status })));
    const okay = !findings.some(item => ['modified', 'missing'].includes(item.status));
    const result = { version, root, target, scope, detected, bundled: bundled.size, installed, ...(command === 'doctor' ? { ok: okay, findings, runtime: process.version } : {}) };
    print(result, (command === 'doctor' ? `Node ${process.version} | ${detected.framework} | ${bundled.size} bundled skills validated\n` : '') + lines.join('\n'));
    return command === 'doctor' && !okay ? 1 : 0;
  }

  const changes = mutate(command, targets, canonicalNames(names), bundled, version, flags.all);
  print({ command, root, scope, target, changes }, changes.length ? changes.map(item => `${item.agent}: ${item.action} ${item.skill}`).join('\n') : 'No changes needed.');
  return 0;
}
