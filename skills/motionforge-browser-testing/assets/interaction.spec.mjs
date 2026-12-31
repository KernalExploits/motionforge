import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('keyboard disclosure and axe scan', async ({ page }) => {
  await page.setViewportSize({width:360,height:800});
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setContent('<html lang="en"><head><title>Demo</title></head><body><main><h1>Help</h1><details><summary>More details</summary><p>Useful content</p></details></main></body></html>');
  await page.keyboard.press('Tab');
  await expect(page.getByText('More details',{exact:true})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Useful content')).toBeVisible();
  const result = await new AxeBuilder({page}).analyze();
  expect(result.violations).toEqual([]);
  expect(errors).toEqual([]);
});
