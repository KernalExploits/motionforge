/** MotionForge's bounded, evidence-based audit. No fabricated composite score. */
import { readdir, readFile, mkdir, stat } from 'node:fs/promises';
import { resolve, join, relative, extname } from 'node:path';

export const DEFAULT_VIEWPORTS = Object.freeze([
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 }
]);
const SKIP = new Set(['node_modules', '.git', '.next', '.cache', '.motionforge', 'coverage', 'test-results', 'playwright-report']);
const SOURCE_EXT = new Set(['.css', '.scss', '.html', '.js', '.mjs', '.jsx', '.ts', '.tsx', '.vue', '.svelte']);
const ASSET_EXT = new Set(['.css', '.js', '.mjs', '.woff', '.woff2', '.png', '.jpg', '.webp', '.svg', '.avif']);
const findings = (id, severity, evidence, recommendation, viewport) => ({ id, severity, evidence, recommendation, ...(viewport ? { viewport } : {}) });
const safeUrl = raw => { try { const url = new URL(raw); url.username = ''; url.password = ''; url.search = ''; url.hash = ''; return url.toString(); } catch { return '(invalid URL)'; } };
const isLoopback = h => ['localhost', '127.0.0.1', '[::1]'].includes(h);
const cap = (a, max = 20) => a.slice(0, max);
const percentile = (xs, fraction) => xs.length ? [...xs].sort((a, b) => a - b)[Math.max(0, Math.ceil(xs.length * fraction) - 1)] : null;

async function exists(path) { try { return await stat(path); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } }
async function walk(root, { maxFiles = 1500, maxDepth = 12 } = {}) {
  const files = []; let truncated = false;
  async function visit(dir, depth) {
    if (depth > maxDepth) { truncated = true; return; }
    let entries;
    try { entries = await readdir(dir, { withFileTypes: true }); } catch (err) { if (err.code === 'ENOENT') return; throw err; }
    for (const entry of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
      if (files.length >= maxFiles) { truncated = true; break; }
      if (entry.isSymbolicLink() || SKIP.has(entry.name) || entry.name.startsWith('.')) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) await visit(path, depth + 1);
      else if (entry.isFile()) files.push(path);
    }
  }
  await visit(root, 0);
  return { files, truncated };
}

export async function auditSource(cwd, { dependencyBudget = 25, assetBudgetBytes = 5000000 } = {}) {
  const result = { status: 'completed', findings: [], directProductionDependencies: null, scannedSourceFiles: 0, omittedLargeSourceFiles: 0, buildAssetBytes: null, buildAssetCount: 0, heuristicCounts: { gradients: 0, backdropBlur: 0, transitionAll: 0 }, truncated: false };
  const pkg = resolve(cwd, 'package.json');
  if (await exists(pkg)) {
    try {
      const p = JSON.parse(await readFile(pkg, 'utf8'));
      const deps = Object.keys(p.dependencies || {}); result.directProductionDependencies = deps.length;
      if (deps.length > dependencyBudget) result.findings.push(findings('dependency-budget', 'warning', { count: deps.length, budget: dependencyBudget }, 'Review bundle attribution and remove or lazy-load nonessential dependencies. Count alone does not prove a regression.'));
      const animation = ['gsap', 'motion', 'framer-motion', 'animejs'].filter(name => deps.includes(name));
      if (animation.length > 1) result.findings.push(findings('animation-library-overlap', 'advisory', { packages: animation }, 'Check whether multiple animation runtimes are necessary; measure actual shipped chunks.'));
    } catch (e) { result.findings.push(findings('invalid-package-json', 'error', { message: e.message }, 'Repair package.json and rerun the audit.')); }
  } else result.findings.push(findings('package-json-absent', 'advisory', {}, 'Dependency count unavailable: no package.json in this directory.'));
  const all = await walk(cwd); result.truncated = all.truncated;
  for (const path of all.files) {
    const name = relative(cwd, path).replaceAll('\\','/');
    if (!SOURCE_EXT.has(extname(path)) || /^(dist|build|out|tests?|docs|examples|skills)\//.test(name)) continue;
    if ((await stat(path)).size > 1024 * 1024) { result.omittedLargeSourceFiles++; continue; }
    const s = await readFile(path,'utf8'); result.scannedSourceFiles++;
    result.heuristicCounts.gradients += (s.match(/(?:linear|radial|conic)-gradient\s*\(/gi) || []).length;
    result.heuristicCounts.backdropBlur += (s.match(/backdrop-filter\s*:\s*blur\s*\(/gi) || []).length;
    result.heuristicCounts.transitionAll += (s.match(/transition(?:-property)?\s*:\s*all\b/gi) || []).length;
  }
  const counts = result.heuristicCounts;
  if (counts.gradients > 10 || counts.backdropBlur > 5) result.findings.push(findings('visual-style-review', 'advisory', counts, 'Review repetition of gradients and frosted panels against the project’s visual direction. These text counts do not determine whether a design is generic or good.'));
  if (counts.transitionAll) result.findings.push(findings('transition-all', 'warning', { count: counts.transitionAll }, 'Prefer intentional properties; use transforms and opacity for motion that should avoid layout work.'));
  for (const dir of ['dist','build','out']) {
    if (!(await exists(resolve(cwd,dir)))?.isDirectory()) continue;
    const files = await walk(resolve(cwd,dir)); result.truncated ||= files.truncated;
    result.buildAssetBytes ??= 0;
    for (const file of files.files) if (ASSET_EXT.has(extname(file))) { result.buildAssetBytes += (await stat(file)).size; result.buildAssetCount++; }
  }
  if (result.buildAssetBytes !== null && result.buildAssetBytes > assetBudgetBytes) result.findings.push(findings('build-asset-budget','warning',{ bytes:result.buildAssetBytes, budgetBytes:assetBudgetBytes, count:result.buildAssetCount },'Inspect route-level transferred bytes and split or compress large assets. This is uncompressed output size, not network transfer.'));
  if (all.truncated || result.omittedLargeSourceFiles) result.findings.push(findings('source-scan-limited','advisory',{ truncated:result.truncated, omittedLargeSourceFiles:result.omittedLargeSourceFiles },'The bounded file scan omitted entries; use a bundler analyzer for complete attribution.'));
  return result;
}

function initObservers() {
  const m = { shifts: [], tasks: [], supported: [], observers: [] };
  Object.defineProperty(window, '__motionforgeAudit', { value: m, configurable: true });
  for (const type of ['layout-shift','longtask']) {
    try {
      if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
      const o = new PerformanceObserver(list=>{ for (const e of list.getEntries()) {
        if(type==='layout-shift' && !e.hadRecentInput) m.shifts.push({ t:e.startTime,v:e.value });
        if(type==='longtask') m.tasks.push(e.duration);
      }});
      o.observe({ type, buffered:true }); m.supported.push(type); m.observers.push(o);
    } catch { /* unsupported; represented by the supported array */ }
  }
}

export function maxLayoutShiftWindow(shifts) {
  let max=0, sum=0, first=null, previous=null;
  for (const {t,v} of [...shifts].sort((a,b)=>a.t-b.t)) {
    if (first === null || t-first > 5000 || t-previous > 1000) { first=t; sum=0; }
    sum+=v; previous=t; max=Math.max(max,sum);
  }
  return max;
}

function inspectDocument() {
  const viewportWidth = document.documentElement.clientWidth;
  const scrollWidth = Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth || 0);
  const visible = el => !!(el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  const describe = el => el.id ? '#'+el.id : el.tagName.toLowerCase()+(el.classList.length ? '.'+[...el.classList].slice(0,2).join('.') : '');
  const overflowExamples = [...document.querySelectorAll('body *')].filter(el=>{ if(!visible(el))return false;const r=el.getBoundingClientRect();return r.width>0 && (r.right>viewportWidth+2||r.left < -2); }).slice(0,10).map(describe);
  const anchors = [...document.querySelectorAll('a[href^="#"]')].filter(visible).filter(a=>{ const h=a.getAttribute('href'); if(h==='#')return false;try {return !document.getElementById(decodeURIComponent(h.slice(1)))&&!document.getElementsByName(decodeURIComponent(h.slice(1))).length;} catch{return true;} }).map(a=>a.getAttribute('href'));
  const brokenImages=[...document.images].filter(im=>visible(im)&&im.complete&&im.naturalWidth===0).map(im=>im.getAttribute('src')?.split(/[?#]/)[0]||'(empty src)');
  return { viewportWidth, scrollWidth, overflowExamples, missingFragmentTargets:anchors.slice(0,20), brokenImages:brokenImages.slice(0,20), domNodes:document.querySelectorAll('*').length };
}

async function sampleFrames(page, observeMs) {
  return page.evaluate(ms => new Promise(resolve=>{
    const deltas=[]; let last=null, id=null, start=performance.now();
    const finish=()=>{cancelAnimationFrame(id);resolve(deltas)};
    const timer=setTimeout(finish,ms+500);
    const frame=t=>{if(last!==null)deltas.push(t-last);last=t;if(performance.now()-start>=ms){clearTimeout(timer);finish()}else{id=requestAnimationFrame(frame)}};
    id=requestAnimationFrame(frame);
  }), observeMs);
}

async function captureVisual(page, name, options) {
  if (options.outputDir && options.baselineDir && resolve(options.outputDir) === resolve(options.baselineDir)) throw new Error("Choose separate output and baseline directories to avoid replacing baseline images.");
  if (!options.outputDir && !options.baselineDir) return { status:'not-requested' };
  const actual = await page.screenshot({ animations:'disabled', caret:'hide', fullPage:false, timeout:15000 });
  const actualPath = options.outputDir ? resolve(options.outputDir,`${name}.png`) : null;
  if (actualPath) { await mkdir(options.outputDir,{recursive:true}); await (await import('node:fs/promises')).writeFile(actualPath,actual); }
  if (!options.baselineDir) return { status:'captured', actualPath };
  const baselinePath = resolve(options.baselineDir,`${name}.png`);
  if (options.updateBaseline === true) { await mkdir(options.baselineDir,{recursive:true}); await (await import('node:fs/promises')).writeFile(baselinePath,actual); return { status:'baseline-written',actualPath,baselinePath }; }
  if (!await exists(baselinePath)) return { status:'missing-baseline',actualPath,baselinePath };
  const { PNG } = await import('pngjs'); const { default:pixelmatch }=await import('pixelmatch');
  const a=PNG.sync.read(actual), b=PNG.sync.read(await readFile(baselinePath));
  if(a.width!==b.width||a.height!==b.height) return { status:'dimension-mismatch',actualPath,baselinePath,actualSize:[a.width,a.height],baselineSize:[b.width,b.height] };
  const diff=new PNG({width:a.width,height:a.height}); const changedPixels=pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:0.1});
  const changedRatio=changedPixels/(a.width*a.height); let diffPath=null;
  if(options.outputDir && changedPixels){diffPath=resolve(options.outputDir,`${name}.diff.png`);await(await import('node:fs/promises')).writeFile(diffPath,PNG.sync.write(diff));}
  return { status:changedRatio>(options.maxVisualDiffRatio??0.01)?'different':'matched',changedPixels,changedRatio,actualPath,baselinePath,diffPath };
}

async function runInteractions(page, contracts, cycles) {
  const results=[]; const samples=[];
  for (let cycle=0;cycle<cycles;cycle++) {
    for (const contract of contracts) {
      const label=contract.name||contract.selector;
      try {
        const locator=page.locator(contract.selector).first();
        if(contract.action==='click') await locator.click({timeout:3000});
        else if(contract.action==='focus') await locator.focus({timeout:3000});
        else if(contract.action==='press') await locator.press(contract.key||'Enter',{timeout:3000});
        else throw new Error('Unsupported action; use click, focus or press.');
        const e=contract.expect; if(!e)throw new Error('Missing explicit expectation');
        const target=page.locator(e.selector||contract.selector).first();
        if('visible' in e) await target.waitFor({state:e.visible?'visible':'hidden',timeout:3000});
        if(e.text!==undefined){const text=await target.textContent({timeout:3000});if(!text?.includes(e.text))throw new Error('Expected text was absent');}
        if(e.attribute){if(await target.getAttribute(e.attribute.name,{timeout:3000})!==e.attribute.value)throw new Error('Expected attribute value did not match');}
        if(!('visible' in e)&&e.text===undefined&&!e.attribute)throw new Error('Expectation has no assertion');
        results.push({name:label,cycle:cycle+1,passed:true});
      }catch(error){results.push({name:label,cycle:cycle+1,passed:false,error:String(error.message).slice(0,450)});}
    }
    samples.push(await page.evaluate(()=>({domNodes:document.querySelectorAll('*').length,usedJsHeapBytes:performance.memory?.usedJSHeapSize??null})));
  }
  return {results,samples};
}

async function browserAudit(url, options, allFindings) {
  const { chromium } = await import('playwright');
  const { default:AxeBuilder } = await import('@axe-core/playwright');
  const executablePath=options.executablePath||process.env.MOTIONFORGE_CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
  const reports=[];
  try {
    for(const v of options.viewports) {
      if(!/^[a-z0-9-]+$/i.test(v.name)||!Number.isInteger(v.width)||!Number.isInteger(v.height)||v.width<200||v.height<200||v.width>4000||v.height>4000) throw new Error('Invalid viewport name or size');
      const context = await browser.newContext({viewport:{width:v.width,height:v.height},reducedMotion:'reduce',deviceScaleFactor:1});
      try {
        await context.addInitScript(initObservers);
        const page=await context.newPage(), errors=[], failedRequests=[], badResponses=[];
        page.on('pageerror',e=>errors.push({type:'pageerror',message:String(e.message).slice(0,500)}));
        page.on('console',m=>{if(m.type()==='error')errors.push({type:'console.error',message:m.text().slice(0,500)});});
        page.on('requestfailed',r=>failedRequests.push({url:safeUrl(r.url()),error:r.failure()?.errorText}));
        page.on('response',r=>{if(r.status()>=400)badResponses.push({url:safeUrl(r.url()),status:r.status()});});
        const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:options.navigationTimeoutMs??20000});
        if(response && response.status()>=400) throw new Error(`Page returned HTTP ${response.status()}`);
        await page.evaluate(()=>Promise.race([document.fonts?.ready??Promise.resolve(),new Promise(r=>setTimeout(r,4000))]));
        // Explicit user-supplied probes are allowed only on loopback unless caller opts in.
        const interactionSpec=options.interactions??[];
        if(interactionSpec.length && !isLoopback(new URL(page.url()).hostname) && !options.allowRemoteInteractions) throw new Error('Interaction probes require a local test site (remote probes need explicit allowRemoteInteractions).');
        const cycles=Math.max(1,Math.min(10,options.interactionCycles??1));
        const initialHeap=await page.evaluate(()=>({domNodes:document.querySelectorAll('*').length,usedJsHeapBytes:performance.memory?.usedJSHeapSize??null}));
        const interactions=interactionSpec.length ? await runInteractions(page,interactionSpec,cycles) : {results:[],samples:[]};
        const documentChecks=await page.evaluate(inspectDocument);
        const reducedMotionActiveAnimations=await page.evaluate(()=>document.getAnimations().filter(a=>{const t=a.effect?.getComputedTiming();return a.playState==='running'&&(t?.endTime===Infinity||t?.endTime>500)}).length);
        const reducedMotionFrameDeltas=await sampleFrames(page,options.observeMs);
        await page.emulateMedia({reducedMotion:'no-preference'});
        const frameDeltas=await sampleFrames(page,options.observeMs);
        await page.emulateMedia({reducedMotion:'reduce'});
        const performanceData=await page.evaluate(()=>{const m=window.__motionforgeAudit; m?.observers.forEach(o=>o.disconnect());return {supported:m?.supported??[],shifts:m?.shifts??[],tasks:m?.tasks??[],resources:performance.getEntriesByType('resource').map(r=>({size:r.transferSize})),reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches};});
        const cls=performanceData.supported.includes('layout-shift')?maxLayoutShiftWindow(performanceData.shifts):null;
        const longTasks=performanceData.supported.includes('longtask')?performanceData.tasks.length:null;
        const p95FrameMs=percentile(frameDeltas,0.95);
        const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
        const violations=axe.violations.map(x=>({id:x.id,impact:x.impact,help:x.help,helpUrl:x.helpUrl,nodes:cap(x.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary})),10),affectedNodes:x.nodes.length}));
        const visual=await captureVisual(page,v.name,options);
        const report={viewport:v,status:'completed',document:documentChecks,accessibility:{violations,incomplete:axe.incomplete.length},errors:cap(errors),failedRequests:cap(failedRequests),badResponses:cap(badResponses),performance:{observationMsPerMode:options.observeMs,reducedMotionActiveAnimations,reducedMotionP95FrameMs:percentile(reducedMotionFrameDeltas,0.95),frameSamples:frameDeltas.length,p95FrameMs,framesOver32ms:frameDeltas.filter(n=>n>32).length,layoutShiftWindowMax:cls,longTasks,reducedMotion:performanceData.reducedMotion,resourceTransferBytesMeasured:performanceData.resources.reduce((n,r)=>n+r.size,0),zeroTransferSizeEntries:performanceData.resources.filter(r=>r.size===0).length},interactionChecks:{status:interactionSpec.length?'completed':'not-requested',results:interactions.results},memoryTrend:{status:interactionSpec.length?'sampled-not-leak-proof':'not-tested',initial:initialHeap,cycles:interactions.samples},visual};
        reports.push(report);
        const add=(id,sev,evidence,recommendation)=>allFindings.push(findings(id,sev,evidence,recommendation,v.name));
        if(documentChecks.scrollWidth>documentChecks.viewportWidth+2)add('horizontal-overflow','error',documentChecks,'Inspect overflowing elements and apply responsive sizing or intentional clipping.');
        if(documentChecks.missingFragmentTargets.length)add('missing-fragment-target','error',documentChecks.missingFragmentTargets,'Repair local anchor targets.');
        if(documentChecks.brokenImages.length)add('broken-image','error',documentChecks.brokenImages,'Check image URLs and server responses.');
        if(errors.length)add('browser-errors','error',cap(errors),'Resolve browser exceptions and console errors.');
        if(failedRequests.length||badResponses.length)add('request-errors','warning',{failed:cap(failedRequests),httpErrors:cap(badResponses)},'Inspect failed asset and API requests; intentional cancellations may be harmless.');
        for(const violation of violations)add('axe-'+violation.id,'error',violation,violation.helpUrl);
        if(cls!==null&&cls>0.1)add('layout-shift','warning',{observedWindowMax:cls},'Reserve space for loading assets; validate field CLS separately.');
        if(reducedMotionActiveAnimations>0)add('reduced-motion-review','advisory',{runningLongAnimations:reducedMotionActiveAnimations},'Check that nonessential long or infinite animations respect reduced-motion preferences; essential activity indicators may be justified.');
        if(longTasks!==null&&longTasks>0)add('long-tasks','warning',{count:longTasks},'Profile long tasks; split expensive work and defer nonessential scripts.');
        if(p95FrameMs!==null&&p95FrameMs>32)add('frame-cadence','warning',{p95FrameMs,samples:frameDeltas.length},'Inspect frame rendering in a stable environment. This is a bounded headless rAF sample, not a device FPS benchmark.');
        if(interactions.results.some(r=>!r.passed))add('interaction-contract-failed','error',interactions.results.filter(r=>!r.passed),'Fix interactions against the supplied explicit expectations.');
        if(['different','dimension-mismatch','missing-baseline'].includes(visual.status))add('visual-baseline-'+visual.status,visual.status==='missing-baseline'?'warning':'error',visual,'Review screenshot evidence in the same browser/OS. Update baselines only after intentional review.');
        const end=interactions.samples.at(-1); if(end&&cycles>=2&&end.domNodes-initialHeap.domNodes>100)add('dom-growth','warning',{initial:initialHeap.domNodes,final:end.domNodes,cycles},'Repeat a complete open/close lifecycle and inspect retained DOM and listeners. Growth is a triage signal, not proof of a leak.');
      }catch(error){const evidence={message:String(error.message).slice(0,650)};reports.push({viewport:v,status:'failed',evidence});allFindings.push(findings('browser-check-failed','error',evidence,'Resolve the browser or page failure and rerun the audit.',v.name));}
      finally{await context.close();}
    }
  }finally{await browser.close();}
  return reports;
}

/** Browser checks are explicit; source-only reports never imply a browser passed. */
export async function runAudit({url,cwd=process.cwd(),...input}={}) {
  const options={...input,viewports:input.viewports??DEFAULT_VIEWPORTS,observeMs:Math.max(250,Math.min(5000,input.observeMs??750))};
  const sourceChecks=await auditSource(resolve(cwd),options);const allFindings=[...sourceChecks.findings];let browserChecks=[];let browserStatus=url?'completed':'not-requested';
  if(url){
    try{const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol)||parsed.username||parsed.password)throw new Error('Use an HTTP(S) URL without inline credentials.');browserChecks=await browserAudit(parsed.toString(),options,allFindings);if(browserChecks.some(r=>r.status==='failed'))browserStatus='failed';}
    catch(error){browserStatus='unavailable';allFindings.push(findings('browser-unavailable','error',{message:String(error.message).slice(0,650)},'Install dependencies and Chromium (`npx playwright install chromium`), start the app, and retry with a valid URL.'));}
  }
  return {schemaVersion:1,ok:!allFindings.some(f=>f.severity==='error'),scope:url?'source-and-browser':'source-only',url:url?safeUrl(url):null,sourceChecks,browserStatus,browserChecks,findings:allFindings,limitations:['Automated axe checks do not establish WCAG conformance; use manual keyboard and assistive technology testing.','Browser metrics are bounded Chromium observations, not real-user Web Vitals or Lighthouse scores.','Full-motion and reduced-motion frame cadence are sampled without arbitrary interactions; scroll-heavy animation, device thermals and real FPS need separate profiling.','Interaction contracts are opt-in; no arbitrary buttons or forms are clicked.','DOM and optional heap samples cannot prove memory leaks; inspect heap snapshots and repeated component mount/unmount cycles.','Source style counts are review prompts only, not a measure of aesthetics.','Visual comparisons require caller-supplied baselines and a consistent browser/OS.']};
}
