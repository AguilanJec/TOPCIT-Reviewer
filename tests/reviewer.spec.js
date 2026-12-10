import { expect, test, devices } from '@playwright/test';

const counting = '#question/py-27';
const passing = 'def count_labels(labels):\n    return sum(s.startswith("PK-") and len(s) == 6 and all(c in "0123456789" for c in s[3:]) for s in labels)';
const failsOnUnicode = 'def count_labels(labels):\n    return sum(s.startswith("PK-") and len(s) == 6 and s[3:].isdigit() for s in labels)';

async function code(page, source, language = 'Python') {
  const editor = page.getByRole('textbox', { name: language + ' code editor' });
  await editor.fill(source);
  await expect(editor).toContainText(source.split('\n')[0]);
  return editor;
}

test('runs samples, restores a Python draft, and grades equivalent code', async ({ page }) => {
  await page.goto('/' + counting);
  await code(page, passing);
  await page.getByRole('button', { name: 'Run sample tests' }).click();
  await expect(page.getByText('1 of 1 sample tests passed.')).toBeVisible({ timeout: 30_000 });
  await page.reload();
  const editor = page.getByRole('textbox', { name: 'Python code editor' });
  await expect(editor).toContainText('all(c in "0123456789"');
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByText('3 of 3 tests passed.')).toBeVisible({ timeout: 30_000 });
});

test('shows Python input, expected, actual, and edge-case explanation', async ({ page }) => {
  await page.goto('/' + counting);
  await code(page, failsOnUnicode);
  await page.getByRole('button', { name: 'Submit answer' }).click();
  const failure = page.locator('.test-failure');
  await expect(failure.getByRole('heading', { name: 'Failing edge-case test' })).toBeVisible({ timeout: 30_000 });
  await expect(failure).toContainText('PK-１２３');
  await expect(failure.locator('dd').nth(1)).toHaveText('1');
  await expect(failure.locator('dd').nth(2)).toHaveText('2');
  await expect(failure).toContainText('Check length, case and ASCII digits.');
});

test('times out a runaway Python loop, then accepts another submission', async ({ page }) => {
  await page.goto('/' + counting);
  await code(page, 'def count_labels(labels):\n    while True:\n        pass');
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByRole('heading', { name: 'Execution timed out' })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/Timed out after 3.5 seconds/)).toBeVisible();
  await expect(page.locator('.test-failure')).toContainText('count_labels(');
  await code(page, passing);
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByText('3 of 3 tests passed.')).toBeVisible({ timeout: 30_000 });
});

test('caps Python console output', async ({ page }) => {
  await page.goto('/' + counting);
  await code(page, passing.replace('    return', '    print("x"*5000)\n    return'));
  await page.getByRole('button', { name: 'Run sample tests' }).click();
  await expect(page.getByText('[Output capped at 4 KB]', { exact: false })).toBeVisible({ timeout: 30_000 });
  const output = await page.locator('.output-console').textContent();
  expect(output.length).toBeLessThan(4200);
});

test('repairs a diagram with pointer dragging and keyboard selection', async ({ page }) => {
  await page.goto('/#question/data-diagram-03');
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByText('The direction is reversed.', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: /Remove Shipment → Order/ }).click();
  const board = page.getByRole('region', { name: 'Diagram editor' });
  const from = await board.getByRole('button', { name: 'Order', exact: true }).boundingBox();
  const to = await board.getByRole('button', { name: 'Shipment', exact: true }).boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(board.locator('.connection-endpoints')).toHaveText(/Order.*Shipment/);
  await board.getByLabel('Relationship').selectOption('generates');
  await board.getByLabel('Cardinality').selectOption('1 → 1');
  await board.getByRole('button', { name: 'Add connection' }).click();
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByText('Incorrect cardinality.', { exact: false })).toBeVisible();
  await board.getByRole('button', { name: /Remove Order → Shipment/ }).click();
  await board.getByRole('button', { name: 'Order', exact: true }).press('Enter');
  await board.getByRole('button', { name: 'Shipment', exact: true }).press('Space');
  await board.getByLabel('Relationship').selectOption('generates');
  await board.getByLabel('Cardinality').selectOption('1 → 0..*');
  await board.getByRole('button', { name: 'Add connection' }).click();
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByRole('heading', { name: 'Correct', exact: true })).toBeVisible();
});

test('constructs and scores a diagram on a mobile viewport with real touch events', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ ...devices['Pixel 7'], baseURL });
  const page = await context.newPage();
  await page.goto('/#question/software-diagram-01');
  const board = page.getByRole('region', { name: 'Diagram editor' });
  const from = await board.getByRole('button', { name: 'Intake', exact: true }).boundingBox();
  const to = await board.getByRole('button', { name: 'Validator', exact: true }).boundingBox();
  const center = rect => ({ x: Math.round(rect.x + rect.width / 2), y: Math.round(rect.y + rect.height / 2) });
  const cdp = await context.newCDPSession(page);
  const touch = (type, point) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [{ ...point, id: 1 }] : [] });
  await touch('touchStart', center(from));
  for (let step = 1; step <= 8; step++) {
    const a = center(from), b = center(to);
    await touch('touchMove', { x: a.x + (b.x - a.x) * step / 8, y: a.y + (b.y - a.y) * step / 8 });
  }
  await touch('touchEnd');
  await expect(board.locator('.connection-endpoints')).toHaveText(/Intake.*Validator/);
  await board.getByLabel('Relationship').selectOption('submit label');
  const add = board.getByRole('button', { name: 'Add connection' });
  await add.scrollIntoViewIfNeeded();
  await touch('touchStart', center(await add.boundingBox()));
  await touch('touchEnd');
  await expect(board.getByRole('listitem').first()).toContainText('Intake → Validator');
  for (const [target, relation] of [['Routing','route valid'], ['Exception queue','flag invalid']]) {
    await board.getByRole('button', { name: 'Validator', exact: true }).tap();
    await board.getByRole('button', { name: target, exact: true }).tap();
    await board.getByLabel('Relationship').selectOption(relation);
    await board.getByRole('button', { name: 'Add connection' }).tap();
  }
  await page.getByRole('button', { name: 'Submit answer' }).tap();
  await expect(page.getByRole('heading', { name: 'Correct', exact: true })).toBeVisible();
  expect(await page.locator('body').evaluate(node => node.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await context.close();
});

test('runs and checks SQL against bundled data', async ({ page }) => {
  await page.goto('/#question/sql-market-13');
  await page.getByText('Harbor Market dataset').click();
  await expect(page.getByRole('cell', { name: 'Ira', exact: true })).toBeVisible();
  await code(page, "SELECT SUM(l.quantity * p.price) FROM lines l JOIN products p ON p.id=l.product_id JOIN orders o ON o.id=l.order_id WHERE o.status='paid'", 'SQL');
  await page.getByRole('button', { name: 'Run query' }).click();
  await expect(page.getByRole('heading', { name: 'Query preview' })).toBeVisible();
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByRole('heading', { name: 'Correct', exact: true })).toBeVisible();
  await expect(page.getByText('Checked against the extended practice dataset.')).toBeVisible();
  await code(page, 'SELECT 3675', 'SQL');
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByRole('heading', { name: 'Needs another look' })).toBeVisible();
  await expect(page.getByRole('cell', { name: '6005', exact: true })).toBeVisible();
});

test('accepts alternative Python blanks and explains each field', async ({ page }) => {
  await page.goto('/#question/py-01');
  await page.getByRole('textbox', { name: 'Blank 1' }).fill('strip');
  await page.getByRole('textbox', { name: 'Blank 2' }).fill('casefold');
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByRole('heading', { name: 'Correct', exact: true })).toBeVisible();
  await expect(page.getByText('Both methods lowercase the given ASCII name.')).toBeVisible();
});

test('filters Java and JavaScript and displays real bank counts', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Programming Python, Java, and JavaScript/ }).click();
  const languages = page.getByRole('group', { name: 'Programming language' });
  await languages.getByRole('button', { name: 'Java', exact: true }).click();
  await expect(page.locator('.count-badge')).toHaveText('30 questions');
  await languages.getByRole('button', { name: 'JavaScript', exact: true }).click();
  await expect(page.locator('.count-badge')).toHaveText('10 questions');
  await page.getByRole('navigation').getByRole('button', { name: 'Bank breakdown' }).click();
  await expect(page.getByRole('row', { name: 'Total 100 100 100 100 400', exact: true })).toHaveCount(2);
});

test('opens a scoped question list from the bank and restores the filters and page', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Browse by module' })).toBeVisible();
  await expect(page.locator('.question-row')).toHaveCount(0);
  await page.getByRole('link', { name: /Data Management SQL, data modeling/ }).click();
  await expect(page.getByRole('heading', { name: 'Data Management', exact: true })).toBeVisible();
  await expect(page.locator('.count-badge')).toHaveText('100 questions');
  const format = page.getByRole('combobox', { name: 'Format', exact: true });
  await expect(format).toBeHidden();
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await format.selectOption('SQL');
  await expect(page.locator('.count-badge')).toHaveText('40 questions');
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByText('13–24 of 40')).toBeVisible();
  const firstTitle = await page.locator('.row-title strong').first().textContent();
  await page.locator('.question-row').first().click();
  await expect(page.getByRole('heading', { name: firstTitle, exact: true })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Question bank', exact: true }).last().click();
  await expect(page.getByText('13–24 of 40')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove SQL filter' })).toBeVisible();
  await page.getByRole('button', { name: 'Remove SQL filter' }).click();
  await expect(page.locator('.count-badge')).toHaveText('100 questions');
});

test('uses bank-wide search and checks answered-only results on mobile', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ ...devices['Pixel 7'], baseURL });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByRole('searchbox', { name: 'Search all questions' }).fill('Normalize a member name');
  await page.getByRole('button', { name: 'Search', exact: true }).tap();
  await expect(page.locator('.count-badge')).toHaveText('1 question');
  await page.getByRole('button', { name: 'Unanswered', exact: true }).tap();
  await page.locator('.question-row').tap();
  await page.getByRole('textbox', { name: 'Blank 1' }).fill('strip');
  await page.getByRole('textbox', { name: 'Blank 2' }).fill('lower');
  await page.getByRole('button', { name: 'Submit answer' }).tap();
  await expect(page.getByRole('heading', { name: 'Correct', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Question bank', exact: true }).tap();
  await expect(page.getByRole('heading', { name: 'No matching questions' })).toBeVisible();
  await page.getByRole('button', { name: 'Answered', exact: true }).tap();
  await expect(page.locator('.question-row')).toContainText('Normalize a member name');
  expect(await page.locator('body').evaluate(node => node.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await context.close();
});

test('holds case and mock feedback until the relevant submission', async ({ page }) => {
  await page.goto('/#cases');
  const study = page.getByRole('article').filter({ hasText: 'Parcel routing at North Dock' });
  await study.getByRole('button', { name: 'Start case' }).click();
  await expect(page.getByText('Question 1 of 4')).toBeVisible();
  await page.getByRole('radio', { name: /Reject a label unless/ }).check();
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.getByRole('heading', { name: 'Correct', exact: true })).toBeVisible();
  await page.goto('/#mock');
  await page.getByRole('button', { name: 'Start mock exam' }).click();
  await page.locator('.question-row').first().click();
  await page.getByRole('textbox', { name: 'Your answer' }).fill('A draft to review against the rubric.');
  await page.getByRole('button', { name: 'Save answer' }).click();
  await expect(page.getByText('Worked answer')).toHaveCount(0);
  await page.getByRole('button', { name: 'Back to mock exam' }).click();
  await expect(page.getByText('1 of 20 answers saved')).toBeVisible();
  await page.getByRole('button', { name: 'Submit exam' }).click();
  await expect(page.getByRole('heading', { name: 'Exam results' })).toBeVisible();
  await page.locator('.question-row').first().click();
  await expect(page.getByText('Worked answer')).toBeVisible();
  await page.getByRole('checkbox').first().check();
  await expect(page.getByText('Scoring rubric · 1/3')).toBeVisible();
});

test('balances the requested count across selected mock topics and restores the exam', async ({ page }) => {
  await page.goto('/#mock');
  await page.getByRole('checkbox', { name: /Software Development/ }).uncheck();
  await page.getByRole('checkbox', { name: /IT Business/ }).uncheck();
  await page.getByRole('spinbutton', { name: 'Number of questions' }).fill('7');
  await page.getByRole('button', { name: 'Start mock exam' }).click();
  const questions = page.locator('.question-row');
  await expect(questions).toHaveCount(7);
  const dataCount = await questions.filter({ hasText: 'Data Management' }).count();
  const systemsCount = await questions.filter({ hasText: 'Systems Architecture & Information Security' }).count();
  expect([dataCount, systemsCount].sort()).toEqual([3, 4]);
  const titles = await questions.locator('.row-title strong').allTextContents();
  expect(new Set(titles).size).toBe(7);
  await page.reload();
  await expect(questions.locator('.row-title strong')).toHaveText(titles);
  await page.getByRole('button', { name: 'New exam' }).click();
  await expect(page.getByRole('spinbutton', { name: 'Number of questions' })).toHaveValue('7');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(questions.locator('.row-title strong')).toHaveText(titles);
});

test('sets a mock exam size from the available focused questions', async ({ page }) => {
  await page.goto('/#mock');
  const start = page.getByRole('button', { name: 'Start mock exam' });
  const count = page.getByRole('spinbutton', { name: 'Number of questions' });
  await page.getByRole('combobox', { name: 'Focus' }).selectOption('language:JavaScript');
  await expect(count).toHaveAttribute('max', '10');
  await expect(start).toBeDisabled();
  await page.getByRole('checkbox', { name: /Software Development/ }).uncheck();
  await expect(page.getByText('No questions match this focus in the selected topics.')).toBeVisible();
  await page.getByRole('checkbox', { name: /Software Development/ }).check();
  await count.fill('1');
  await start.click();
  await expect(page.locator('.question-row')).toHaveCount(1);
  await expect(page.locator('.question-row').first()).toContainText('Software Development · JavaScript');
});
