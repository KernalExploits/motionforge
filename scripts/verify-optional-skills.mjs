/**
 * Optional graphics integration test. No optional package is installed by MotionForge.
 * See docs/SKILL-VALIDATION.md for the isolated package setup.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const repo=fileURLToPath(new URL('../',import.meta.url));
const optionalRoot=process.argv[2];
if (!optionalRoot) throw new Error('Usage: node scripts/verify-optional-skills.mjs /absolute/optional-dependency-directory');
const base=path.resolve(optionalRoot), r3f=path.join(base,'r3f');
const fixtureDir=await fs.mkdtemp(path.join(r3f,'fixture-'));
const requireOptional=createRequire(path.join(r3f,'package.json'));
const esbuild=requireOptional('esbuild');
const readAsset=(skill,file)=>fs.readFile(path.join(repo,'skills',skill,'assets',file));
const browser=await chromium.launch({ ...(process.env.MOTIONFORGE_CHROMIUM_EXECUTABLE?{executablePath:process.env.MOTIONFORGE_CHROMIUM_EXECUTABLE}:{}), args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({viewport:{width:800,height:600}});
try{
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 async function fixture(){await page.setContent('<html lang="en"><title>Graphics fixture</title><main><div id="scene" style="height:300px;width:500px;background:#20342c">Fallback visual</div><div id="app"></div></main></html>');}
 async function load(skill,file){
  const source=(await readAsset(skill,file)).toString();
  await page.evaluate(async(source)=>{
    const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
    try{window.recipe=await import(url);}finally{URL.revokeObjectURL(url);}
  },source);
 }
 async function waitCanvas(count){await page.waitForFunction(count=>document.querySelectorAll('#scene canvas').length===count,count);}
 await fixture();
 await page.addScriptTag({path:path.join(base,'node_modules/three/build/three.min.js')});
 await load('motionforge-three','torus-scene.mjs');
 const webgl=await page.evaluate(()=>Boolean(document.createElement('canvas').getContext('webgl2')));
 await page.evaluate(()=>window.cleanup=recipe.mountTorus(document.querySelector('#scene'),THREE));
 if(webgl){await waitCanvas(1); console.log('Three: real canvas rendered');}
 else console.log('Three: fallback verified (WebGL2 unavailable)');
 await page.evaluate(()=>cleanup()); await waitCanvas(0);
 assert.ok(await page.locator('#scene').textContent());
 // Explicitly exercise a renderer failing to initialize, independent of driver availability.
 await page.evaluate(()=>window.cleanup=recipe.mountTorus(document.querySelector('#scene'),{WebGLRenderer:class{constructor(){throw new Error('No renderer');}}}));
 await waitCanvas(0); await page.evaluate(()=>cleanup());
 console.log('Three: disposal and initialization fallback passed');

 await fixture();
 await page.addScriptTag({path:path.join(base,'node_modules/three/build/three.min.js')});
 await page.addScriptTag({path:path.join(base,'node_modules/vanta/dist/vanta.waves.min.js')});
 await page.emulateMedia({reducedMotion:'reduce'});
 await load('motionforge-vanta','background.mjs');
 await page.evaluate(()=>window.cleanup=recipe.mountVantaBackground(document.querySelector('#scene'),VANTA.WAVES,THREE));
 await waitCanvas(0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 if(webgl){await waitCanvas(1);console.log('Vanta: real Waves canvas rendered');}
 else console.log('Vanta: fallback verified (WebGL2 unavailable)');
 await page.emulateMedia({reducedMotion:'reduce'});
 await waitCanvas(0); await page.evaluate(()=>cleanup());
 console.log('Vanta: preference-driven teardown and fallback passed');

 await fs.writeFile(path.join(fixtureDir,'Scene.jsx'),await readAsset('motionforge-react-three-fiber','Scene.jsx'));
 await fs.writeFile(path.join(fixtureDir,'MotionView.jsx'),await readAsset('motionforge-page-transitions','MotionView.jsx'));
 await fs.writeFile(path.join(fixtureDir,'entry.jsx'),"import React,{useState} from 'react'; import {createRoot} from 'react-dom/client'; import Scene from './Scene.jsx'; import {MotionView} from './MotionView.jsx'; const root=createRoot(document.querySelector('#app')); function App(){const [active,setActive]=useState(false);return <><button onClick={()=>setActive(x=>!x)}>Change view</button><MotionView viewKey={active?'two':'one'}><h2>{active?'Second view':'First view'}</h2></MotionView><Scene/></>}root.render(<App/>);window.unmount=()=>root.unmount();");
 const build=await esbuild.build({entryPoints:[path.join(fixtureDir,'entry.jsx')],bundle:true,platform:'browser',format:'iife',write:false,define:{'process.env.NODE_ENV':'"production"'}});
 await fixture();
 await page.addScriptTag({content:build.outputFiles[0].text});
 await page.getByRole('heading',{name:'First view'}).waitFor();
 await page.getByRole('button',{name:'Change view'}).click();
 await page.getByRole('heading',{name:'Second view'}).waitFor();
 console.log('Motion: bundled actual React view switch passed');
 if(webgl){await page.locator('#app canvas').waitFor();console.log('React Three Fiber: real Canvas rendered');}
 else {await page.getByText('Static 3D illustration').waitFor();console.log('React Three Fiber: fallback rendered (WebGL2 unavailable)');}
 await page.evaluate(()=>unmount());
 await page.waitForFunction(()=>document.querySelector('#app').children.length===0);
 assert.deepEqual(errors,[]);
 console.log('Optional integration checks passed; no uncaught page errors.');
}finally{
 await browser.close();
 await fs.rm(fixtureDir,{recursive:true,force:true});
}
