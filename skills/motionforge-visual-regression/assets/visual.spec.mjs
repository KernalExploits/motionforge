import { test, expect } from '@playwright/test';

for (const width of [360,768,1440]) {
  test('stable layout at '+width, async ({ page }) => {
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce',colorScheme:'light'});
    const url = process.env.MOTIONFORGE_TEST_URL;
    if (url) await page.goto(url);
    else await page.setContent('<main style="margin:20px;font:20px sans-serif"><h1>Visual fixture</h1><p>Stable content for baseline testing.</p></main>');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('main')).toBeVisible();
    await expect(page).toHaveScreenshot('layout-'+width+'.png',{animations:'disabled',caret:'hide'});
  });
}
