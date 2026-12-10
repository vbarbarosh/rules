const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const {chromium} = require('playwright');

// Run with Playwright and Chromium installed: node --test tests/browser/guide-prompts.test.js
// Each audit guide ends with a prompt for an agent, and its Copy button puts
// exactly that prompt on the clipboard, ready to paste.
const page_url = `file://${path.join(__dirname, '../../docs/audits.html')}`;
let browser;

test.before(async function () {
    browser = await chromium.launch({executablePath: chromium.executablePath()});
});

test.after(async function () {
    await browser?.close();
});

test('audits: each guide ends with a prompt, and its Copy puts exactly the prompt on the clipboard', async function () {
    const context = await browser.newContext({viewport: {width: 1280, height: 800}, permissions: ['clipboard-read', 'clipboard-write']});
    const page = await context.newPage();
    try {
        await page.route('https://**/*', v => v.abort());
        await page.goto(page_url);
        const guides = await page.locator('section.guide').all();
        assert.equal(guides.length, 7);
        for (const guide of guides) {
            const name = await guide.getAttribute('id');
            assert.equal(await guide.locator('.prose h3').last().textContent(), 'Prompt for an agent', name);
            const form = guide.locator('.prose .form').last();
            const prompt = await form.locator('pre').textContent();
            // it names its guides, and each one it names is there
            const files = Array.from(prompt.matchAll(/https:\/\/raw\.githubusercontent\.com\/vbarbarosh\/rules\/main\/(audits\/\w+\.md)/g), v => v[1]);
            assert.ok(files.length > 0, `${name}: no guide named`);
            for (const file of files) {
                assert.ok(fs.existsSync(path.join(__dirname, '../..', file)), `${name}: ${file}`);
            }
            await form.hover();
            await form.locator('.copy').click();
            assert.equal(await page.evaluate(() => navigator.clipboard.readText()), prompt, name);
        }
    }
    finally {
        await context.close();
    }
});
