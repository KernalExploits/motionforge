import {defineConfig} from '@playwright/test';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const state=path.resolve(process.env.MOTIONFORGE_RECIPE_STATE || path.join(os.tmpdir(),'motionforge-recipe-state'));
const executablePath=process.env.MOTIONFORGE_CHROMIUM_EXECUTABLE;
export default defineConfig({
  testDir:fileURLToPath(new URL('../skills/',import.meta.url)),
  testMatch:['**/interaction.spec.mjs','**/visual.spec.mjs'],
  workers:1, timeout:30000,
  snapshotDir:path.join(state,'snapshots'),
  outputDir:path.join(state,'results'),
  reporter:'list',
  use:{browserName:'chromium',launchOptions:executablePath?{executablePath}:{}}
});
