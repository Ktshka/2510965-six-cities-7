
import { describe, expect, it } from 'vitest';

import type { Offer } from '../types/offer';
import type { Review } from '../types/review';

import {
  changeFavoriteStatus,
  fetchOffer,
  fetchNearOffers,
  fetchReviews,
  logout,
  postReview,
} from './action';
import { offerReducer } from './offer-reducer';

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

const mockReview: Review = {
  id: 'review-1',
  offerId: 'offer-1',
  user: {
    name: 'Alex',
    avatarUrl: 'img/avatar.jpg',
  },
  rating: 5,
  comment: 'Great apartment!',
  date: '2026-12-15T10:00:00.000Z',
};

describe('Offer reducer', () => {
  it('returns the initial state', () => {
    expect(offerReducer(undefined, { type: 'UNKNOWN_ACTION' })).toEqual({
      offer: null,
      nearOffers: [],
      reviews: [],
      isOfferLoading: false,
      isOfferNotFound: false,
      isReviewSending: false,
    });
  });

  it('resets the offer and starts loading when fetching begins', () => {
    const state = offerReducer(
      {
        offer: mockOffer,
        nearOffers: [],
        reviews: [],
        isOfferLoading: false,
        isOfferNotFound: true,
        isReviewSending: false,
      },
      fetchOffer.pending('request-id', 'offer-1'),
    );

    expect(state.offer).toBeNull();
    expect(state.isOfferLoading).toBe(true);
    expect(state.isOfferNotFound).toBe(false);
  });

  it('saves the offer when fetching succeeds', () => {
    const state = offerReducer(
      undefined,
      fetchOffer.fulfilled(mockOffer, 'request-id', 'offer-1'),
    );

    expect(state.offer).toEqual(mockOffer);
    expect(state.isOfferLoading).toBe(false);
    expect(state.isOfferNotFound).toBe(false);
  });

  it('sets not found status when the offer returns 404', () => {
    const state = offerReducer(
      undefined,
      fetchOffer.rejected(
        new Error('Not found'),
        'request-id',
        'offer-1',
        404,
      ),
    );

    expect(state.isOfferLoading).toBe(false);
    expect(state.isOfferNotFound).toBe(true);
  });

  it('does not set not found status for other errors', () => {
    const state = offerReducer(
      undefined,
      fetchOffer.rejected(
        new Error('Request failed'),
        'request-id',
        'offer-1',
      ),
    );

    expect(state.isOfferLoading).toBe(false);
    expect(state.isOfferNotFound).toBe(false);
  });

  it('saves nearby offers when fetching succeeds', () => {
    const state = offerReducer(
      undefined,
      fetchNearOffers.fulfilled(
        [mockOffer],
        'request-id',
        'offer-1',
      ),
    );

    expect(state.nearOffers).toEqual([mockOffer]);
  });

  it('saves reviews when fetching succeeds', () => {
    const state = offerReducer(
      undefined,
      fetchReviews.fulfilled(
        [mockReview],
        'request-id',
        'offer-1',
      ),
    );

    expect(state.reviews).toEqual([mockReview]);
  });

  it('sets review sending status when posting starts', () => {
    const state = offerReducer(
      undefined,
      postReview.pending('request-id', {
        offerId: 'offer-1',
        review: {
          comment: 'Great apartment!',
          rating: 5,
        },
      }),
    );

    expect(state.isReviewSending).toBe(true);
  });

  it('adds a review and resets sending status when posting succeeds', () => {
    const state = offerReducer(
      undefined,
      postReview.fulfilled(
        mockReview,
        'request-id',
        {
          offerId: 'offer-1',
          review: {
            comment: 'Great apartment!',
            rating: 5,
          },
        },
      ),
    );

    expect(state.reviews).toEqual([mockReview]);
    expect(state.isReviewSending).toBe(false);
  });

  it('resets sending status when posting fails', () => {
    const state = offerReducer(
      undefined,
      postReview.rejected(
        new Error('Request failed'),
        'request-id',
        {
          offerId: 'offer-1',
          review: {
            comment: 'Great apartment!',
            rating: 5,
          },
        },
      ),
    );

    expect(state.isReviewSending).toBe(false);
  });

  it('clears favorite marks on the offer and nearby offers after logout', () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };
    const state = offerReducer(
      {
        offer: favoriteOffer,
        nearOffers: [{ ...favoriteOffer, id: 'offer-2' }],
        reviews: [mockReview],
        isOfferLoading: false,
        isOfferNotFound: false,
        isReviewSending: false,
      },
      logout(),
    );

    expect(state.offer?.isFavorite).toBe(false);
    expect(state.nearOffers.every((offer) => !offer.isFavorite)).toBe(true);
    expect(state.reviews).toEqual([mockReview]);
  });

  it('updates favorite marks in nearby offers after a favorite change', () => {
    const state = offerReducer(
      {
        offer: mockOffer,
        nearOffers: [mockOffer],
        reviews: [],
        isOfferLoading: false,
        isOfferNotFound: false,
        isReviewSending: false,
      },
      changeFavoriteStatus.fulfilled(
        mockOffer,
        'request-id',
        { offerId: mockOffer.id, status: 1 },
      ),
    );

    expect(state.offer?.isFavorite).toBe(true);
    expect(state.nearOffers[0].isFavorite).toBe(true);
  });
});
