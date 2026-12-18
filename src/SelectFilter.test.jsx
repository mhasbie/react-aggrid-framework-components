import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SelectFilter from './SelectFilter';
import SelectFloatingFilter from './SelectFloatingFilter';

const fruit = { lemon: 'Lemon', orange: 'Orange', apple: 'Apple' };
const bool = { true: 'Yes', false: 'No' };
const colDef = { field: 'fruit', headerName: 'Fruit' };

describe('SelectFilter', () => {
	it('renders options from the options map with a placeholder label', () => {
		render(<SelectFilter model={null} onModelChange={vi.fn()} colDef={colDef} options={fruit} />);
		const select = screen.getByRole('combobox');
		expect(screen.getByRole('option', { name: 'Select Fruit...' })).toBeInTheDocument();
		expect(screen.getByRole('option', { name: 'Lemon' })).toHaveValue('lemon');
		expect(screen.getByRole('option', { name: 'Apple' })).toHaveValue('apple');
		expect(select).toHaveValue('');
	});

	it('falls back to the capitalized field name without headerName', () => {
		render(<SelectFilter model={null} onModelChange={vi.fn()} colDef={{ field: 'citrus' }} options={bool} />);
		expect(screen.getByRole('option', { name: 'Select Citrus...' })).toBeInTheDocument();
	});

	it('reflects the model value', () => {
		render(<SelectFilter model={{ value: 'orange' }} onModelChange={vi.fn()} colDef={colDef} options={fruit} />);
		expect(screen.getByRole('combobox')).toHaveValue('orange');
	});

	it('reports changes and clearing via onModelChange', () => {
		const onModelChange = vi.fn();
		render(<SelectFilter model={null} onModelChange={onModelChange} colDef={colDef} options={fruit} />);
		const select = screen.getByRole('combobox');

		fireEvent.change(select, { target: { value: 'apple' } });
		expect(onModelChange).toHaveBeenLastCalledWith({ value: 'apple' });

		fireEvent.change(select, { target: { value: '' } });
		expect(onModelChange).toHaveBeenLastCalledWith(null);
	});
});

describe('SelectFloatingFilter', () => {
	it('is driven by the model prop and reports changes', () => {
		const onModelChange = vi.fn();
		const { rerender } = render(
			<SelectFloatingFilter model={{ value: 'lemon' }} onModelChange={onModelChange} colDef={colDef} options={fruit} />
		);
		const select = screen.getByRole('combobox');
		expect(select).toHaveValue('lemon');

		// Parent model change (e.g. from the main filter) updates the UI.
		rerender(<SelectFloatingFilter model={null} onModelChange={onModelChange} colDef={colDef} options={fruit} />);
		expect(select).toHaveValue('');

		fireEvent.change(select, { target: { value: 'apple' } });
		expect(onModelChange).toHaveBeenLastCalledWith({ value: 'apple' });

		fireEvent.change(select, { target: { value: '' } });
		expect(onModelChange).toHaveBeenLastCalledWith(null);
	});

	it('inherits options from filterParams when not passed directly', () => {
		render(
			<SelectFloatingFilter model={null} onModelChange={vi.fn()} colDef={colDef} filterParams={{ options: fruit }} />
		);
		expect(screen.getByRole('option', { name: 'Lemon' })).toBeInTheDocument();
	});

	it('derives the field name from the column prop when colDef is absent (AG Grid 37 floating params)', () => {
		render(
			<SelectFloatingFilter
				model={null}
				onModelChange={vi.fn()}
				column={{ getColDef: () => colDef }}
				options={fruit}
			/>
		);
		const select = screen.getByRole('combobox');
		expect(select).toHaveAttribute('aria-label', 'Select Fruit');
		expect(screen.getByRole('option', { name: 'Select Fruit...' })).toBeInTheDocument();
	});
});
