/** Exercise the local project library against a running Vite development server. */
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';

const base = new URL(process.env.QA_BASE_URL || 'http://localhost:4173');
const browser = await puppeteer.launch({
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
  ],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = new URL(request.url());
    const local = url.origin === base.origin;
    const browserResource = ['data:', 'blob:'].includes(url.protocol);
    void (local || browserResource ? request.continue() : request.abort());
  });
  await page.evaluateOnNewDocument(() => {
    const key = 'godsEyeView.sceneProject.v2';
    if (!localStorage.getItem(key)) {
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 7,
          scenes: [
            { id: 'original-scene', title: 'Original scene', shots: [] },
          ],
        }),
      );
    }
  });

  const selector = '#scene-project-select';
  const library = '.scene-project-library';
  async function openAuthoring() {
    await page.waitForFunction(
      () =>
        window.__godsEyeView?.sceneDirector &&
        document.getElementById('loading-screen')?.classList.contains('hidden'),
      { timeout: 60_000 },
    );
    if (
      !(await page.$(`${selector}:is(:not([disabled]))`)) ||
      !(await page.$eval(
        selector,
        (element) => element.getClientRects().length,
      ))
    ) {
      await page.click('[data-rail-item="scene-panel"]');
    }
    await page.waitForSelector(selector, { visible: true });
  }
  async function clickButton(label) {
    const button = await page.evaluateHandle(
      (label, library) =>
        [...document.querySelectorAll(`${library} button`)].find(
          (element) => element.textContent.trim() === label,
        ),
      label,
      library,
    );
    try {
      assert.ok(button.asElement(), `Missing button ${label}`);
      await button.asElement().click();
    } finally {
      await button.dispose();
    }
  }
  async function nameProject(action, label) {
    await clickButton(action);
    const input = await page.waitForSelector(`${library} input`, {
      visible: true,
    });
    await input.focus();
    await page.keyboard.down('Control');
    await page.keyboard.press('A');
    await page.keyboard.up('Control');
    await input.type(label);
    await clickButton('SAVE');
    await page.waitForSelector(`${library} input`, { hidden: true });
    assert.equal(
      await page.$eval(selector, (element) => element.selectedOptions[0].text),
      label,
    );
  }
  async function selectProject(id, sceneCount) {
    await page.select(selector, id);
    await page.waitForFunction(
      (selector, id, sceneCount) =>
        document.querySelector(selector)?.value === id &&
        document.querySelector('#scene-select')?.options.length === sceneCount,
      { timeout: 10_000 },
      selector,
      id,
      sceneCount,
    );
  }

  await page.goto(new URL('/?welcome=0', base).href, {
    waitUntil: 'domcontentloaded',
  });
  await openAuthoring();
  assert.equal(
    await page.$eval(selector, (element) => element.value),
    'original',
  );
  await nameProject('NEW PROJECT', 'Travel film');
  const id = await page.$eval(selector, (element) => element.value);
  page.once('dialog', (dialog) => void dialog.accept('Travel scene'));
  await page.click('#scene-new-btn');
  await page.waitForFunction(
    () => document.querySelector('#scene-select').options.length === 1,
  );
  await page.click('#scene-undo-btn');
  await page.waitForFunction(
    () => document.querySelector('#scene-select').options.length === 0,
  );
  await page.click('#scene-redo-btn');
  await page.waitForFunction(
    () => document.querySelector('#scene-select').options.length === 1,
  );
  await page.click('#scene-undo-btn');
  await page.waitForFunction(
    () => document.querySelector('#scene-select').options.length === 0,
  );
  await nameProject('RENAME', 'Coastal route');
  await selectProject('original', 1);
  await selectProject(id, 0);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await openAuthoring();
  assert.equal(
    await page.$eval(selector, (element) => element.selectedOptions[0].text),
    'Coastal route',
  );
  page.once('dialog', (dialog) => void dialog.dismiss());
  await clickButton('DELETE PROJECT');
  assert.equal(await page.$eval(selector, (element) => element.value), id);
  page.once('dialog', (dialog) => void dialog.accept());
  await clickButton('DELETE PROJECT');
  await page.waitForFunction(
    (selector) => document.querySelector(selector)?.options.length === 1,
    { timeout: 10_000 },
    selector,
  );
  assert.equal(
    await page.$eval(selector, (element) => element.value),
    'original',
  );
  assert.equal(
    await page.$eval('#scene-select', (element) => element.value),
    'original-scene',
  );
  console.log(
    'Passed project creation, undo/redo, rename, switching, reload and confirmed deletion',
  );
} finally {
  await browser.close();
}
