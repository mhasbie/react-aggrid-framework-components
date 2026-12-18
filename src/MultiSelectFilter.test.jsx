import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

vi.mock('react-bootstrap-typeahead', async () => {
	const React = await import('react');
	function Typeahead(props) {
		return (
			<div
				data-testid="typeahead"
				data-id={props.id}
				data-multiple={String(!!props.multiple)}
				data-clear-button={String(!!props.clearButton)}
				data-label-key={props.labelKey}
			>
				<input placeholder={props.placeholder} readOnly />
				{(props.selected || []).map((sel) => (
					<span key={sel.key} data-testid="selected-token">{sel.name}</span>
				))}
				{(props.options || []).map((opt) => (
					<button
						key={opt.key}
						type="button"
						onClick={() => props.onChange([...(props.selected || []), opt])}
					>
						{opt.name}
					</button>
				))}
				<button type="button" onClick={() => props.onChange([])}>clear-all</button>
			</div>
		);
	}
	return { Typeahead };
});

import MultiSelectFilter from './MultiSelectFilter';
import MultiSelectFloatingFilter from './MultiSelectFloatingFilter';

const fruit = { lemon: 'Lemon', apple: 'Apple', durian: 'Durian' };
const colDef = { field: 'fruit', headerName: 'Fruit' };

describe('MultiSelectFilter', () => {
	it('passes multiple/clearButton/labelKey/placeholder/id to Typeahead', () => {
		render(<MultiSelectFilter model={null} onModelChange={vi.fn()} colDef={colDef} options={fruit} />);
		const typeahead = screen.getByTestId('typeahead');
		expect(typeahead).toHaveAttribute('data-multiple', 'true');
		expect(typeahead).toHaveAttribute('data-clear-button', 'true');
		expect(typeahead).toHaveAttribute('data-label-key', 'name');
		expect(typeahead.dataset.id).toBeTruthy();
		expect(screen.getByPlaceholderText('Select Fruit...')).toBeInTheDocument();
	});

	it('reflects selected values from the model', () => {
		const model = { value: [{ key: 'lemon', name: 'Lemon' }] };
		render(<MultiSelectFilter model={model} onModelChange={vi.fn()} colDef={colDef} options={fruit} />);
		expect(screen.getByTestId('selected-token')).toHaveTextContent('Lemon');
	});

	it('reports selections and clearing via onModelChange', () => {
		const onModelChange = vi.fn();
		render(<MultiSelectFilter model={null} onModelChange={onModelChange} colDef={colDef} options={fruit} />);

		fireEvent.click(screen.getByRole('button', { name: 'Apple' }));
		expect(onModelChange).toHaveBeenLastCalledWith({ value: [{ key: 'apple', name: 'Apple' }] });

		fireEvent.click(screen.getByRole('button', { name: 'clear-all' }));
		expect(onModelChange).toHaveBeenLastCalledWith(null);
	});
});

describe('MultiSelectFloatingFilter', () => {
	it('is driven by the model prop and reports changes', () => {
		const onModelChange = vi.fn();
		const model = { value: [{ key: 'durian', name: 'Durian' }] };
		const { rerender } = render(
			<MultiSelectFloatingFilter model={model} onModelChange={onModelChange} colDef={colDef} options={fruit} />
		);
		expect(screen.getByTestId('selected-token')).toHaveTextContent('Durian');

		rerender(<MultiSelectFloatingFilter model={null} onModelChange={onModelChange} colDef={colDef} options={fruit} />);
		expect(screen.queryByTestId('selected-token')).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole('button', { name: 'Lemon' }));
		expect(onModelChange).toHaveBeenLastCalledWith({ value: [{ key: 'lemon', name: 'Lemon' }] });
	});

	it('inherits options from filterParams when not passed directly', () => {
		render(
			<MultiSelectFloatingFilter model={null} onModelChange={vi.fn()} colDef={colDef} filterParams={{ options: fruit }} />
		);
		expect(screen.getByRole('button', { name: 'Durian' })).toBeInTheDocument();
	});

	it('derives the field name from the column prop when colDef is absent (AG Grid 37 floating params)', () => {
		render(
			<MultiSelectFloatingFilter
				model={null}
				onModelChange={vi.fn()}
				column={{ getColDef: () => colDef }}
				options={fruit}
			/>
		);
		expect(screen.getByPlaceholderText('Select Fruit...')).toBeInTheDocument();
	});
});
