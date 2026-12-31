import fs from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(process.argv[2] || 'dist');
const prefix = process.argv[3] || '/';
if (!prefix.startsWith('/') || !prefix.endsWith('/')) throw new Error('Prefix must start and end with /');
const index = await fs.readFile(path.join(root,'index.html'),'utf8');
const attrs = [
  ...Array.from(index.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi),m=>m[1]),
  ...Array.from(index.matchAll(/<link\b[^>]*>/gi)).filter(m=>/\brel\s*=\s*["'](?:stylesheet|modulepreload)["']/i.test(m[0])).map(m=>m[0].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1]).filter(Boolean)
];
const failures=[];
for (const raw of attrs) {
  if (/^(?:[a-z]+:|\/\/|#)/i.test(raw)) continue;
  const ref = raw.split(/[?#]/)[0];
  if (ref.startsWith('/') && !ref.startsWith(prefix)) { failures.push('Wrong base path: '+raw); continue; }
  const local = path.resolve(root, decodeURIComponent(ref.startsWith('/')?ref.slice(prefix.length):ref));
  const relative = path.relative(root,local);
  if (relative.startsWith('..'+path.sep) || relative === '..' || path.isAbsolute(relative)) { failures.push('Path leaves output: '+raw); continue; }
  try { if (!(await fs.stat(local)).isFile()) failures.push('Not a file: '+raw); }
  catch { failures.push('Missing asset: '+raw); }
}
console.log(JSON.stringify({checked:attrs.length,failures},null,2));
if(failures.length) process.exitCode=1;
