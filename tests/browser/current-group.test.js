const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const {chromium} = require('playwright');

// Run with Playwright and Chromium installed: node --test tests/browser/current-group.test.js
// The side list marks the group whose terms are being read: a group's terms
// mark the group, a glossary's own terms the glossary, also when groups follow
// them; the glossary around a marked group is the one the reader is within.
const page_url = `file://${path.join(__dirname, '../../docs/glossaries.html')}`;
const CASES = [
    {id: 'KIND-01', current: 'KIND', within: ['AGENT']},
    {id: 'TEST-01', current: 'TEST', within: []},
    {id: 'TEST-14', current: 'TEST', within: []},
    {id: 'AUDIT-01', current: 'AUDIT', within: ['TEST']},
    {id: 'MAP-01', current: 'MAP', within: []},
];
let browser;

test.before(async function () {
    browser = await chromium.launch({executablePath: chromium.executablePath()});
});

test.after(async function () {
    await browser?.close();
});

for (const width of [1280, 390]) {
    test(`${width}px: the side list marks the group of the term being read`, async function () {
        const context = await browser.newContext({viewport: {width, height: 800}});
        const page = await context.newPage();
        try {
            await page.route('https://**/*', v => v.abort());
            await page.goto(page_url);
            for (const {id, current, within} of CASES) {
                await page.locator(`#${id}`).evaluate(v => v.scrollIntoView({behavior: 'instant'}));
                await page.evaluate(() => new Promise(v => requestAnimationFrame(() => requestAnimationFrame(v))));
                const marked = await page.evaluate(function () {
                    return {current: groups_of('.current'), within: groups_of('.within')};

                    function groups_of(selector) {
                        return Array.from(document.querySelectorAll(`nav.groups a${selector}`), v => v.dataset.group);
                    }
                });
                assert.deepEqual(marked, {current: [current], within}, id);
            }
        }
        finally {
            await context.close();
        }
    });
}
