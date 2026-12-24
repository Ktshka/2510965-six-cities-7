import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import OfferCard from './offer-card';
import type { Offer } from '../../types/offer';

vi.mock('../favorite-button/favorite-button', () => ({
  default: ({
    offer,
    variant,
  }: {
    offer: { id: string };
    variant: string;
  }) => (
    <button
      type="button"
      data-testid="favorite-button"
      data-offer-id={offer.id}
      data-variant={variant}
    >
      Favorite
    </button>
  ),
}));

const mockOffer: Offer = {
  id: 'offer-1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  city: {
    name: 'Paris',
    location: {
      latitude: 48.8566,
      longitude: 2.3522,
      zoom: 12,
    },
  },
  location: {
    latitude: 48.8566,
    longitude: 2.3522,
    zoom: 12,
  },
  isFavorite: false,
  isPremium: true,
  rating: 4.5,
  previewImage: 'https://example.com/image.jpg',
  images: [],
  description: '',
  bedrooms: 1,
  maxAdults: 2,
  goods: [],
  host: {
    name: 'John',
    avatarUrl: 'https://example.com/avatar.jpg',
    isPro: false,
  },
};

function renderOfferCard(
  offer: Offer = mockOffer,
  props: {
    variant?: 'cities' | 'favorites' | 'near-places';
    onActiveOfferChange?: (offerId: string | null) => void;
  } = {},
) {
  return render(
    <MemoryRouter>
      <OfferCard offer={offer} {...props} />
    </MemoryRouter>,
  );
}

describe('Component: OfferCard', () => {
  it('renders offer title', () => {
    renderOfferCard();

    expect(screen.getByRole('link', { name: mockOffer.title })).toBeInTheDocument();
  });

  it('renders offer price', () => {
    renderOfferCard();

    expect(screen.getByText('€120')).toBeInTheDocument();
    expect(screen.getByText(/night/i)).toBeInTheDocument();
  });

  it('renders premium mark for premium offer', () => {
    renderOfferCard();

    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('does not render premium mark for regular offer', () => {
    renderOfferCard({
      ...mockOffer,
      isPremium: false,
    });

    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('capitalizes offer type', () => {
    renderOfferCard();

    expect(screen.getByText('Apartment')).toBeInTheDocument();
  });

  it('renders offer image with correct attributes', () => {
    renderOfferCard();

    const image = screen.getByAltText('Place image');

    expect(image).toHaveAttribute('src', mockOffer.previewImage);
    expect(image).toHaveAttribute('width', '260');
    expect(image).toHaveAttribute('height', '200');
  });

  it('renders correct offer links', () => {
    renderOfferCard();

    const links = screen.getAllByRole('link');

    expect(links).toHaveLength(2);
    links.forEach((link) => {
      expect(link).toHaveAttribute('href', `/offer/${mockOffer.id}`);
    });
  });

  it('renders favorite button with correct props', () => {
    renderOfferCard();

    const favoriteButton = screen.getByTestId('favorite-button');

    expect(favoriteButton).toHaveAttribute('data-offer-id', mockOffer.id);
    expect(favoriteButton).toHaveAttribute('data-variant', 'card');
  });

  it('uses smaller image dimensions for favorites variant', () => {
    renderOfferCard(mockOffer, { variant: 'favorites' });

    const image = screen.getByAltText('Place image');

    expect(image).toHaveAttribute('width', '150');
    expect(image).toHaveAttribute('height', '110');
    expect(image.closest('article')).toHaveClass('favorites__card');
    expect(
      image.closest('article')?.querySelector('.place-card__info'),
    ).toHaveClass('favorites__card-info');
  });

  it('calls onActiveOfferChange on mouse enter and leave', () => {
    const onActiveOfferChange = vi.fn();

    renderOfferCard(mockOffer, { onActiveOfferChange });

    const card = screen.getByRole('article');

    fireEvent.mouseEnter(card);
    expect(onActiveOfferChange).toHaveBeenLastCalledWith(mockOffer.id);

    fireEvent.mouseLeave(card);
    expect(onActiveOfferChange).toHaveBeenLastCalledWith(null);
  });
});
