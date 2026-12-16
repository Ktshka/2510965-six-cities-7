import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import OffersList from './offer-list';
import type { Offer } from '../../types/offer';

const mockOffers: Offer[] = [
  {
    id: 'offer-1',
    title: 'Beautiful apartment',
    type: 'apartment',
    price: 120,
    city: {
      name: 'Paris',
      location: { latitude: 48.8566, longitude: 2.3522, zoom: 12 },
    },
    location: { latitude: 48.8566, longitude: 2.3522, zoom: 12 },
    isFavorite: false,
    isPremium: true,
    rating: 4.5,
    previewImage: 'image-1.jpg',
    images: [],
    description: [],
    bedrooms: 1,
    maxAdults: 2,
    goods: [],
    host: { name: 'John', avatarUrl: 'avatar.jpg', isPro: false },
  },
  {
    id: 'offer-2',
    title: 'Cozy room',
    type: 'room',
    price: 80,
    city: {
      name: 'Cologne',
      location: { latitude: 50.9384, longitude: 6.9599, zoom: 12 },
    },
    location: { latitude: 50.9384, longitude: 6.9599, zoom: 12 },
    isFavorite: false,
    isPremium: false,
    rating: 4,
    previewImage: 'image-2.jpg',
    images: [],
    description: [],
    bedrooms: 1,
    maxAdults: 1,
    goods: [],
    host: { name: 'Jane', avatarUrl: 'avatar-2.jpg', isPro: false },
  },
];

vi.mock('../offer-card/offer-card', () => ({
  default: ({
    offer,
    variant,
    onActiveOfferChange,
  }: {
    offer: Offer;
    variant: string;
    onActiveOfferChange?: (offerId: string | null) => void;
  }) => (
    <article
      data-testid="offer-card"
      data-offer-id={offer.id}
      data-variant={variant}
      onMouseEnter={() => onActiveOfferChange?.(offer.id)}
      onMouseLeave={() => onActiveOfferChange?.(null)}
    >
      {offer.title}
    </article>
  ),
}));

describe('Component: OffersList', () => {
  it('renders all offers', () => {
    render(
      <MemoryRouter>
        <OffersList offers={mockOffers} />
      </MemoryRouter>,
    );

    expect(screen.getAllByTestId('offer-card')).toHaveLength(2);
    expect(screen.getByText('Beautiful apartment')).toBeInTheDocument();
    expect(screen.getByText('Cozy room')).toBeInTheDocument();
  });

  it('renders empty list when there are no offers', () => {
    const { container } = render(
      <MemoryRouter>
        <OffersList offers={[]} />
      </MemoryRouter>,
    );

    expect(container.querySelectorAll('[data-testid="offer-card"]')).toHaveLength(0);
  });

  it('uses cities variant by default', () => {
    render(
      <MemoryRouter>
        <OffersList offers={mockOffers} />
      </MemoryRouter>,
    );

    expect(document.querySelector('.cities__places-list')).toBeInTheDocument();

    screen.getAllByTestId('offer-card').forEach((card) => {
      expect(card).toHaveAttribute('data-variant', 'cities');
    });
  });

  it('renders near-places variant', () => {
    render(
      <MemoryRouter>
        <OffersList offers={mockOffers} variant="near-places" />
      </MemoryRouter>,
    );

    expect(document.querySelector('.near-places__list')).toBeInTheDocument();

    screen.getAllByTestId('offer-card').forEach((card) => {
      expect(card).toHaveAttribute('data-variant', 'near-places');
    });
  });

  it('passes correct offers to cards', () => {
    render(
      <MemoryRouter>
        <OffersList offers={mockOffers} />
      </MemoryRouter>,
    );

    const cards = screen.getAllByTestId('offer-card');

    expect(cards[0]).toHaveAttribute('data-offer-id', 'offer-1');
    expect(cards[1]).toHaveAttribute('data-offer-id', 'offer-2');
  });

  it('passes onActiveOfferChange to cards', () => {
    const onActiveOfferChange = vi.fn();

    render(
      <MemoryRouter>
        <OffersList
          offers={mockOffers}
          onActiveOfferChange={onActiveOfferChange}
        />
      </MemoryRouter>,
    );

    const cards = screen.getAllByTestId('offer-card');

    fireEvent.mouseEnter(cards[0]);
    expect(onActiveOfferChange).toHaveBeenLastCalledWith('offer-1');

    fireEvent.mouseLeave(cards[0]);
    expect(onActiveOfferChange).toHaveBeenLastCalledWith(null);
  });

  it('renders correct list class for near-places variant', () => {
    const { container } = render(
      <MemoryRouter>
        <OffersList offers={mockOffers} variant="near-places" />
      </MemoryRouter>,
    );

    expect(container.firstChild).toHaveClass('near-places__list', 'places__list');
  });
});
