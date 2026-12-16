import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import EmptyOffers from './empty-offers';

describe('Component: EmptyOffers', () => {
  it('renders the message about unavailable offers', () => {
    render(<EmptyOffers cityName="Amsterdam" />);

    expect(
      screen.getByText('No places to stay available'),
    ).toBeInTheDocument();
  });

  it('displays the name of the selected city', () => {
    render(<EmptyOffers cityName="Amsterdam" />);

    expect(
      screen.getByText(
        'We could not find any property available at the moment in Amsterdam',
      ),
    ).toBeInTheDocument();
  });

  it('displays the correct city name when the city changes', () => {
    const { rerender } = render(<EmptyOffers cityName="Amsterdam" />);

    expect(screen.getByText(/in Amsterdam/)).toBeInTheDocument();

    rerender(<EmptyOffers cityName="Paris" />);

    expect(screen.getByText(/in Paris/)).toBeInTheDocument();
    expect(screen.queryByText(/in Amsterdam/)).not.toBeInTheDocument();
  });
});
