const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: true });
    // Mask automation
    const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
    });
    const page = await context.newPage();
    
    // Load state correctly
    await page.goto('https://example.com', { waitUntil: 'networkidle' });
    
    // Safely wait for target
    await page.waitForSelector('h1', { timeout: 5000 });
    
    // Extract
    const title = await page.title();
    console.log('Title:', title);
    
    await browser.close();
})();
