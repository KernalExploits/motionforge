import { chromium } from 'playwright';
const target = process.argv[2];
if (!target) { console.error('Usage: node browser-diagnostic.mjs http://localhost:4173'); process.exit(2); }
const parsed = new URL(target);
if (!['http:','https:'].includes(parsed.protocol)) throw new Error('HTTP(S) URL required');
const clean = value => { try { const u = new URL(value); return u.origin + u.pathname; } catch { return '(unknown)'; } };
const executablePath=process.env.MOTIONFORGE_CHROMIUM_EXECUTABLE;
const browser = await chromium.launch(executablePath?{executablePath}:{});
const page = await browser.newPage({viewport:{width:390,height:844}});
const findings=[];
page.on('pageerror', err => findings.push({type:'page-error',message:err.message}));
page.on('console', msg => { if(msg.type()==='error') findings.push({type:'console-error',message:msg.text()}); });
page.on('requestfailed', req => findings.push({type:'request-failed',url:clean(req.url()),message:req.failure()?.errorText}));
page.on('response', res => { if (res.status() >= 400) findings.push({type:'http-error',status:res.status(),url:clean(res.url())}); });
try {
  await page.goto(target,{waitUntil:'load',timeout:20000});
  const dimensions = await page.evaluate(() => ({viewport:innerWidth,width:document.documentElement.scrollWidth}));
  console.log(JSON.stringify({findings,dimensions},null,2));
  if(findings.some(f=>f.type==='page-error') || dimensions.width > dimensions.viewport+1) process.exitCode=1;
} catch(error) { console.error(error.message); process.exitCode=1; }
finally { await browser.close(); }
