import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthorizationStatus } from '../../const';
import type { Offer } from '../../types/offer';
import * as actions from '../../store/action';

import FavoriteButton from './favorite-button';

const { mockDispatch, mockAuthorizationStatus } = vi.hoisted(() => ({
  mockDispatch: vi.fn(),
  mockAuthorizationStatus: {
    value: 'AUTH',
  },
}));

vi.mock('../../hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: () => mockAuthorizationStatus.value,
}));

const changeFavoriteStatusSpy = vi.spyOn(actions, 'changeFavoriteStatus');

const mockOffer: Offer = {
  id: 'offer-1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  city: {
    name: 'Amsterdam',
    location: {
      latitude: 52.374,
      longitude: 4.889,
      zoom: 13,
    },
  },
  location: {
    latitude: 52.37,
    longitude: 4.89,
    zoom: 16,
  },
  isFavorite: false,
  isPremium: true,
  rating: 4.5,
  previewImage: 'img/offer.jpg',
  images: ['img/offer-1.jpg'],
  description: ['Comfortable apartment'],
  bedrooms: 2,
  maxAdults: 4,
  goods: ['Wi-Fi'],
  host: {
    name: 'John',
    avatarUrl: 'img/avatar.jpg',
    isPro: true,
  },
};

const renderFavoriteButton = (offer: Offer = mockOffer) =>
  render(
    <MemoryRouter initialEntries={['/offer/offer-1']}>
      <Routes>
        <Route
          path="/offer/:id"
          element={<FavoriteButton offer={offer} variant="offer" />}
        />
        <Route path="/login" element={<h1>Login page</h1>} />
      </Routes>
    </MemoryRouter>,
  );

describe('Component: FavoriteButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthorizationStatus.value = AuthorizationStatus.Auth;
  });

  it('renders button for an offer that is not in bookmarks', () => {
    renderFavoriteButton();

    expect(
      screen.getByRole('button', { name: 'To bookmarks' }),
    ).toBeInTheDocument();
  });

  it('renders button for an offer that is already in bookmarks', () => {
    renderFavoriteButton({ ...mockOffer, isFavorite: true });

    expect(
      screen.getByRole('button', { name: 'In bookmarks' }),
    ).toBeInTheDocument();
  });

  it('adds an offer to bookmarks for an authorized user', () => {
    renderFavoriteButton();

    fireEvent.click(screen.getByRole('button'));

    expect(changeFavoriteStatusSpy).toHaveBeenCalledWith({
      offerId: mockOffer.id,
      status: 1,
    });
    expect(mockDispatch).toHaveBeenCalledTimes(1);
    expect(mockDispatch).toHaveBeenCalledWith(expect.any(Function));
  });

  it('removes an offer from bookmarks for an authorized user', () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };

    renderFavoriteButton(favoriteOffer);

    fireEvent.click(screen.getByRole('button'));

    expect(changeFavoriteStatusSpy).toHaveBeenCalledWith({
      offerId: favoriteOffer.id,
      status: 0,
    });
    expect(mockDispatch).toHaveBeenCalledTimes(1);
    expect(mockDispatch).toHaveBeenCalledWith(expect.any(Function));
  });

  it('redirects unauthorized user to login page', () => {
    mockAuthorizationStatus.value = AuthorizationStatus.NoAuth;

    renderFavoriteButton();

    fireEvent.click(screen.getByRole('button'));

    expect(
      screen.getByRole('heading', { name: 'Login page' }),
    ).toBeInTheDocument();
    expect(mockDispatch).not.toHaveBeenCalled();
  });

  it('does not dispatch action for an unauthorized user', () => {
    mockAuthorizationStatus.value = AuthorizationStatus.Unknown;

    renderFavoriteButton();

    fireEvent.click(screen.getByRole('button'));

    expect(mockDispatch).not.toHaveBeenCalled();
  });
});
