import { describe, expect, it } from 'vitest';

import { DEFAULT_CITY } from '../const';
import type { City, Offer } from '../types/offer';

import {
  changeCity,
  fillOffers,
  fetchOffers,
  logout,
} from './action';
import { offersReducer } from './offers-reducer';

const mockCity: City = {
  name: 'Amsterdam',
  location: {
    latitude: 52.374,
    longitude: 4.889,
    zoom: 13,
  },
};

const mockOffer: Offer = {
  id: 'offer-1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  city: mockCity,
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
  description: 'Comfortable apartment',
  bedrooms: 2,
  maxAdults: 4,
  goods: ['Wi-Fi'],
  host: {
    name: 'John',
    avatarUrl: 'img/avatar.jpg',
    isPro: true,
  },
};

describe('Offers reducer', () => {
  it('returns the initial state', () => {
    expect(offersReducer(undefined, { type: 'UNKNOWN_ACTION' })).toEqual({
      city: DEFAULT_CITY,
      offers: [],
      favoriteOffers: [],
      isOffersLoading: false,
    });
  });

  it('changes the current city', () => {
    const state = offersReducer(
      undefined,
      changeCity(mockCity),
    );

    expect(state.city).toEqual(mockCity);
  });

  it('fills the offers list', () => {
    const state = offersReducer(
      undefined,
      fillOffers([mockOffer]),
    );

    expect(state.offers).toEqual([mockOffer]);
  });

  it('sets loading status when fetching offers starts', () => {
    const state = offersReducer(
      undefined,
      fetchOffers.pending('request-id', undefined),
    );

    expect(state.isOffersLoading).toBe(true);
  });

  it('saves offers and resets loading status when fetching succeeds', () => {
    const state = offersReducer(
      {
        city: DEFAULT_CITY,
        offers: [],
        favoriteOffers: [],
        isOffersLoading: true,
      },
      fetchOffers.fulfilled([mockOffer], 'request-id', undefined),
    );

    expect(state.offers).toEqual([mockOffer]);
    expect(state.isOffersLoading).toBe(false);
  });

  it('resets loading status when fetching offers fails', () => {
    const state = offersReducer(
      {
        city: DEFAULT_CITY,
        offers: [],
        favoriteOffers: [],
        isOffersLoading: true,
      },
      fetchOffers.rejected(
        new Error('Request failed'),
        'request-id',
        undefined,
      ),
    );

    expect(state.isOffersLoading).toBe(false);
  });

  it('clears favorite offers and favorite marks after logout', () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };
    const state = offersReducer(
      {
        city: DEFAULT_CITY,
        offers: [favoriteOffer],
        favoriteOffers: [favoriteOffer],
        isOffersLoading: false,
      },
      logout(),
    );

    expect(state.favoriteOffers).toEqual([]);
    expect(state.offers[0].isFavorite).toBe(false);
  });
});
