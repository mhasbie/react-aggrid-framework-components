import { test, expect } from '@playwright/test';

// E2E coverage for the AG Grid 37 filter handlers in a real browser.
// The fixture (e2e/app) renders the README grid: Fruit (multi-select)
// and Citrus ? (boolean select), each with a floating filter.
// Rows: lemon/orange/grapefruit are citrus=true, apple/mangosteen/durian false.

const fruitCells = (page) =>
	page.locator('[data-testid="grid"] .ag-row .ag-cell[col-id="fruit"]');

const floatingContainer = (page, colId) =>
	page.locator(`.ag-floating-filter[col-id="${colId}"]`);

const floatingSelect = (page) => floatingContainer(page, 'citrus').locator('select');

const floatingTypeahead = (page) =>
	floatingContainer(page, 'fruit').locator('input.rbt-input-main');

async function filterModel(page) {
	return JSON.parse(await page.getByTestId('filter-model').innerText());
}

function expectModel(page, expected) {
	return expect.poll(() => filterModel(page)).toEqual(expected);
}

async function openFilterMenu(page, colId, headerName) {
	const header = page.locator(
		`.ag-header-cell[role="columnheader"][col-id="${colId}"]`
	);
	await header.hover();
	await header.locator('.ag-header-cell-filter-button').click();
	const menu = page.locator(
		`.ag-filter-menu[aria-label="${headerName} Column Filter"]`
	);
	await expect(menu).toBeVisible();
	return menu;
}

async function closeFilterMenu(page, menu) {
	await page.keyboard.press('Escape');
	// Escape alone does not always dismiss the AG Grid popup (focus may be
	// in the filter control), so also click an empty area of the grid.
	await page
		.locator('[data-testid="grid"]')
		.click({ position: { x: 20, y: 430 } });
	await expect(menu).toHaveCount(0);
}

async function pickTypeaheadOption(page, input, query, name) {
	await input.click();
	await input.fill(query);
	const option = page
		.locator('.rbt-menu [role="option"]')
		.filter({ hasText: new RegExp(`^${name}$`) });
	await expect(option).toBeVisible();
	await option.click();
}

async function clearTypeahead(container) {
	await container.getByRole('button', { name: 'Clear', exact: true }).click();
}

test.beforeEach(async ({ page }) => {
	await page.goto('/');
	await expect(fruitCells(page)).toHaveText([
		'lemon',
		'orange',
		'grapefruit',
		'apple',
		'mangosteen',
		'durian',
	]);
});

test('smoke: grid, headers and floating controls render', async ({ page }) => {
	await expect(page.getByRole('columnheader', { name: 'Fruit' })).toBeVisible();
	await expect(page.getByRole('columnheader', { name: 'Citrus ?' })).toBeVisible();

	// Floating select for citrus: placeholder + Yes/No options. The field
	// name comes from column.getColDef() — AG Grid 37 floating params carry
	// no colDef, so this guards the resolveFieldName fallback.
	await expect(floatingSelect(page)).toHaveAttribute('aria-label', 'Select Citrus ?');
	await expect(floatingSelect(page).locator('option')).toHaveText([
		'Select Citrus ?...',
		'Yes',
		'No',
	]);
	await expect(floatingSelect(page)).toHaveValue('');

	// Floating typeahead for fruit.
	await expect(floatingTypeahead(page)).toBeVisible();
	await expect(floatingTypeahead(page)).toHaveAttribute('placeholder', 'Select Fruit...');

	await expectModel(page, {});
});

test('floating select filters rows, reports model, and clears to null', async ({ page }) => {
	await floatingSelect(page).selectOption('false');

	await expect(fruitCells(page)).toHaveText(['apple', 'mangosteen', 'durian']);
	await expectModel(page, { citrus: { value: 'false' } });

	// Back to the placeholder option clears the filter entirely.
	await floatingSelect(page).selectOption('');
	await expect(fruitCells(page)).toHaveCount(6);
	await expectModel(page, {});
});

test('main filter popup select filters rows and stays in sync with the floating filter', async ({ page }) => {
	const menu = await openFilterMenu(page, 'citrus', 'Citrus ?');
	const menuSelect = menu.locator('select');
	await expect(menuSelect).toHaveAttribute('aria-label', 'Select Citrus ?');

	await menuSelect.selectOption('true');
	await expect(fruitCells(page)).toHaveText(['lemon', 'orange', 'grapefruit']);
	await expectModel(page, { citrus: { value: 'true' } });

	// The floating filter reflects the model set from the popup.
	await closeFilterMenu(page, menu);
	await expect(floatingSelect(page)).toHaveValue('true');

	// Clearing from the floating filter is reflected back in the popup.
	await floatingSelect(page).selectOption('');
	await expect(fruitCells(page)).toHaveCount(6);
	await expectModel(page, {});

	const reopened = await openFilterMenu(page, 'citrus', 'Citrus ?');
	await expect(reopened.locator('select')).toHaveValue('');
});

test('floating multi-select adds tokens, filters rows, and clears to null', async ({ page }) => {
	const fruit = floatingContainer(page, 'fruit');

	await pickTypeaheadOption(page, floatingTypeahead(page), 'lem', 'Lemon');
	await expect(fruitCells(page)).toHaveText(['lemon']);
	await expect(fruit.locator('.rbt-token-label')).toHaveText(['Lemon']);
	await expectModel(page, {
		fruit: { value: [{ key: 'lemon', name: 'Lemon' }] },
	});

	await pickTypeaheadOption(page, floatingTypeahead(page), 'app', 'Apple');
	await expect(fruitCells(page)).toHaveText(['lemon', 'apple']);
	await expect(fruit.locator('.rbt-token-label')).toHaveText(['Lemon', 'Apple']);
	await expectModel(page, {
		fruit: {
			value: [
				{ key: 'lemon', name: 'Lemon' },
				{ key: 'apple', name: 'Apple' },
			],
		},
	});

	// The main popup shows the same tokens (floating -> menu sync).
	const menu = await openFilterMenu(page, 'fruit', 'Fruit');
	await expect(menu.locator('.rbt-token-label')).toHaveText(['Lemon', 'Apple']);
	await closeFilterMenu(page, menu);

	await clearTypeahead(fruit);
	await expect(fruitCells(page)).toHaveCount(6);
	await expect(fruit.locator('.rbt-token-label')).toHaveCount(0);
	await expectModel(page, {});
});

test('main filter popup multi-select filters rows and stays in sync with the floating filter', async ({ page }) => {
	const menu = await openFilterMenu(page, 'fruit', 'Fruit');
	const menuTypeahead = menu.locator('input.rbt-input-main');

	await pickTypeaheadOption(page, menuTypeahead, 'ora', 'Orange');
	await pickTypeaheadOption(page, menuTypeahead, 'dur', 'Durian');

	await expect(fruitCells(page)).toHaveText(['orange', 'durian']);
	await expectModel(page, {
		fruit: {
			value: [
				{ key: 'orange', name: 'Orange' },
				{ key: 'durian', name: 'Durian' },
			],
		},
	});

	// The floating filter shows the tokens selected in the popup.
	await closeFilterMenu(page, menu);
	await expect(
		floatingContainer(page, 'fruit').locator('.rbt-token-label')
	).toHaveText(['Orange', 'Durian']);

	await clearTypeahead(floatingContainer(page, 'fruit'));
	await expect(fruitCells(page)).toHaveCount(6);
	await expectModel(page, {});
});

test('combined filters intersect, and programmatic models update both filter UIs', async ({ page }) => {
	// Citrus = No AND Fruit in {Lemon, Apple} -> only Apple passes both.
	await floatingSelect(page).selectOption('false');
	await pickTypeaheadOption(page, floatingTypeahead(page), 'lem', 'Lemon');
	await pickTypeaheadOption(page, floatingTypeahead(page), 'app', 'Apple');
	await expect(fruitCells(page)).toHaveText(['apple']);

	// Clearing the fruit filter restores the citrus-only result.
	await clearTypeahead(floatingContainer(page, 'fruit'));
	await expect(fruitCells(page)).toHaveText(['apple', 'mangosteen', 'durian']);
	await expectModel(page, { citrus: { value: 'false' } });

	// Programmatic model: Durian, with the citrus filter still active.
	await page.evaluate(() => {
		window.__gridApi.setColumnFilterModel('fruit', {
			value: [{ key: 'durian', name: 'Durian' }],
		});
		window.__gridApi.onFilterChanged();
	});
	await expect(fruitCells(page)).toHaveText(['durian']);
	await expect(
		floatingContainer(page, 'fruit').locator('.rbt-token-label')
	).toHaveText(['Durian']);
	await expectModel(page, {
		citrus: { value: 'false' },
		fruit: { value: [{ key: 'durian', name: 'Durian' }] },
	});

	// Clearing the citrus model programmatically resets the floating select.
	await page.evaluate(() => {
		window.__gridApi.setColumnFilterModel('citrus', null);
		window.__gridApi.onFilterChanged();
	});
	await expect(floatingSelect(page)).toHaveValue('');
	await expect(fruitCells(page)).toHaveText(['durian']);
	await expectModel(page, {
		fruit: { value: [{ key: 'durian', name: 'Durian' }] },
	});
});
