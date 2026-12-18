import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import MultiSelectFilter from './MultiSelectFilter';

describe('real Typeahead smoke', () => {
	it('renders with real react-bootstrap-typeahead', () => {
		const renderResult = render(
			<MultiSelectFilter
				model={{ value: [{ key: 'lemon', name: 'Lemon' }] }}
				onModelChange={vi.fn()}
				colDef={{ field: 'fruit', headerName: 'Fruit' }}
				options={{ lemon: 'Lemon', apple: 'Apple' }}
			/>
		);
		const { container } = renderResult;
		expect(container.querySelector('input')).not.toBeNull();
		expect(screen.getByText('Lemon')).toBeInTheDocument();
	});
});
