import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import type { AxiosInstance } from 'axios';

import type { Offer } from '../types/offer';
import type { AuthInfo } from '../types/auth-info';
import type { Review } from '../types/review';

import {
  fetchOffers,
  fetchFavoriteOffers,
  changeFavoriteStatus,
  fetchOffer,
  fetchNearOffers,
  fetchReviews,
  postReview,
  checkAuth,
} from './action';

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

const mockUser: AuthInfo = {
  email: 'test@example.com',
  token: 'test-token',
};

const createTestStore = (api: AxiosInstance) =>
  configureStore({
    reducer: (state: { value: number } = { value: 0 }) => state,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: api,
        },
      }),
  });

const createMockApi = () =>
  ({
    get: vi.fn(),
    post: vi.fn(),
  }) as unknown as AxiosInstance;

describe('Async actions', () => {
  it('fetches offers', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockResolvedValue({ data: [mockOffer] });

    const store = createTestStore(api);
    const result = await store.dispatch(fetchOffers());

    expect(result.type).toBe(fetchOffers.fulfilled.type);
    expect(result.payload).toEqual([mockOffer]);
    expect(api.get).toHaveBeenCalledWith('/offers');
  });

  it('handles offers fetching error', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockRejectedValue(new Error('Request failed'));

    const store = createTestStore(api);
    const result = await store.dispatch(fetchOffers());

    expect(result.type).toBe(fetchOffers.rejected.type);
  });

  it('fetches favorite offers', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockResolvedValue({ data: [mockOffer] });

    const store = createTestStore(api);
    const result = await store.dispatch(fetchFavoriteOffers());

    expect(result.type).toBe(fetchFavoriteOffers.fulfilled.type);
    expect(result.payload).toEqual([mockOffer]);
    expect(api.get).toHaveBeenCalledWith('/favorite');
  });

  it('changes favorite status', async () => {
    const api = createMockApi();
    vi.mocked(api.post).mockResolvedValue({ data: mockOffer });

    const store = createTestStore(api);
    const result = await store.dispatch(
      changeFavoriteStatus({ offerId: 'offer-1', status: 1 }),
    );

    expect(result.type).toBe(changeFavoriteStatus.fulfilled.type);
    expect(result.payload).toEqual(mockOffer);
    expect(api.post).toHaveBeenCalledWith('/favorite/offer-1/1');
  });

  it('fetches an offer by ID', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockResolvedValue({ data: mockOffer });

    const store = createTestStore(api);
    const result = await store.dispatch(fetchOffer('offer-1'));

    expect(result.type).toBe(fetchOffer.fulfilled.type);
    expect(result.payload).toEqual(mockOffer);
    expect(api.get).toHaveBeenCalledWith('/offers/offer-1');
  });

  it('handles an offer not found error', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockRejectedValue({
      response: {
        status: 404,
      },
    });

    const store = createTestStore(api);
    const result = await store.dispatch(fetchOffer('unknown-id'));

    expect(result.type).toBe(fetchOffer.rejected.type);

    if (fetchOffer.rejected.match(result)) {
      expect(result.payload).toBe(404);
    }
  });

  it('fetches nearby offers', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockResolvedValue({ data: [mockOffer] });

    const store = createTestStore(api);
    const result = await store.dispatch(fetchNearOffers('offer-1'));

    expect(result.type).toBe(fetchNearOffers.fulfilled.type);
    expect(result.payload).toEqual([mockOffer]);
    expect(api.get).toHaveBeenCalledWith('/offers/offer-1/nearby');
  });

  it('fetches reviews', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockResolvedValue({ data: [mockReview] });

    const store = createTestStore(api);
    const result = await store.dispatch(fetchReviews('offer-1'));

    expect(result.type).toBe(fetchReviews.fulfilled.type);
    expect(result.payload).toEqual([mockReview]);
    expect(api.get).toHaveBeenCalledWith('/comments/offer-1');
  });

  it('sends a new review', async () => {
    const api = createMockApi();
    vi.mocked(api.post).mockResolvedValue({ data: mockReview });

    const store = createTestStore(api);
    const reviewData = {
      offerId: 'offer-1',
      review: {
        comment: 'Great apartment!',
        rating: 5,
      },
    };

    const result = await store.dispatch(postReview(reviewData));

    expect(result.type).toBe(postReview.fulfilled.type);
    expect(result.payload).toEqual(mockReview);
    expect(api.post).toHaveBeenCalledWith(
      '/comments/offer-1',
      reviewData.review,
    );
  });

  it('handles review sending error', async () => {
    const api = createMockApi();
    vi.mocked(api.post).mockRejectedValue(new Error('Request failed'));

    const store = createTestStore(api);
    const result = await store.dispatch(
      postReview({
        offerId: 'offer-1',
        review: {
          comment: 'Great apartment!',
          rating: 5,
        },
      }),
    );

    expect(result.type).toBe(postReview.rejected.type);
  });

  it('checks authorization', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockResolvedValue({ data: mockUser });

    const store = createTestStore(api);
    const result = await store.dispatch(checkAuth());

    expect(result.type).toBe(checkAuth.fulfilled.type);
    expect(result.payload).toEqual(mockUser);
    expect(api.get).toHaveBeenCalledWith('/login');
  });

  it('handles authorization check error', async () => {
    const api = createMockApi();
    vi.mocked(api.get).mockRejectedValue(new Error('Request failed'));

    const store = createTestStore(api);
    const result = await store.dispatch(checkAuth());

    expect(result.type).toBe(checkAuth.rejected.type);
  });
});
