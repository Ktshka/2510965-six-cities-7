import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import Spinner from './spinner';

describe('Spinner component', () => {
  it('renders the loading indicator', () => {
    render(<Spinner />);

    expect(screen.getByRole('status', { name: 'Loading' }))
      .toBeInTheDocument();

    expect(screen.getByText('Loading offers...'))
      .toBeInTheDocument();
  });
});
