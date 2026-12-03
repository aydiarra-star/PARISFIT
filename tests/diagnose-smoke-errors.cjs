const { chromium } = require('@playwright/test');
(async () => {
  const browser = await chromium.launch({headless:true, ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']} : {})});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.stack || error.message));
    await page.goto(process.env.BASE_URL || 'http://localhost:3000');
    await page.locator('#water-quick').click();
    await page.reload();
    await page.locator('[data-energy]').first().click();
    await page.locator('[data-e="low"]').click();
    await page.locator('#read-discipline').click();
    await page.locator('.close').click();
    await page.locator('#challenges').click();
    await page.locator('#challenge-add').click();
    await page.locator('#habit-save').click();
    await page.locator('.mobile-nav [data-view="switch"]').click();
    await page.locator('.mobile-nav [data-view="today"]').click();
    await page.locator('#workout-rec').click();
    await page.waitForTimeout(100);
    console.log(JSON.stringify({pageErrors:errors}, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
