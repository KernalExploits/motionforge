import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir: './browser-tests',
  timeout: 45000,
  workers: 2,
  reporter: [['list'], ['html', {open:'never'}]],
  use: {baseURL:'http://127.0.0.1:4173', browserName:'chromium', launchOptions: process.env.MOTIONFORGE_CHROMIUM_EXECUTABLE ? {executablePath:process.env.MOTIONFORGE_CHROMIUM_EXECUTABLE} : {}, trace:'retain-on-failure', screenshot:'only-on-failure'},
  webServer:{command:'npm run serve',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI,timeout:20000}
});
