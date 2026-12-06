import { createAction, createAsyncThunk } from '@reduxjs/toolkit';
import { isAxiosError } from 'axios';
import type { AxiosInstance } from 'axios';

import type { City, Offer } from '../types/offer';
import type { AuthInfo, LoginData } from '../types/auth-info';
import type { Review, NewReview } from '../types/review';
import { saveToken } from '../services/token';

type ThunkExtra = {
  extra: AxiosInstance;
  rejectValue: number;
};

type PostReviewData = ReviewData & {
  offerId: string;
};

const getErrorStatus = (error: unknown): number => {
  if (isAxiosError(error)) {
    return error.response?.status ?? 0;
  }

  return 0;
};

type OfferThunkConfig = {
  extra: AxiosInstance;
  rejectValue: number;
};

export const changeCity = createAction<City>('city/change');

export const fillOffers = createAction<Offer[]>('offers/fill');

export const fetchOffers = createAsyncThunk<
  Offer[],
  undefined,
  ThunkExtra
>(
  'offers/fetch',
  async (_arg, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<Offer[]>('/offers');
      return data;
    } catch (error) {
      return rejectWithValue(getErrorStatus(error));
    }
  },
);

export const fetchOffer = createAsyncThunk<
  Offer,
  string,
  ThunkExtra
>(
  'offer/fetch',
  async (offerId, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<Offer>(`/offers/${offerId}`);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorStatus(error));
    }
  },
);

export const fetchNearbyOffers = createAsyncThunk<
  Offer[],
  string,
  ThunkExtra
>(
  'offer/fetchNearby',
  async (offerId, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<Offer[]>(`/offers/${offerId}/nearby`);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorStatus(error));
    }
  },
);

export const fetchReviews = createAsyncThunk<
  Review[],
  string,
  ThunkExtra
>(
  'reviews/fetch',
  async (offerId, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<Review[]>(`/comments/${offerId}`);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorStatus(error));
    }
  },
);

export const postReview = createAsyncThunk<
  Review,
  PostReviewData,
  ThunkExtra
>(
  'reviews/post',
  async ({ offerId, comment, rating }, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<Review>(`/comments/${offerId}`, {
        comment,
        rating,
      });
      return data;
    } catch (error) {
      return rejectWithValue(getErrorStatus(error));
    }
  },
);

export const fetchOffer = createAsyncThunk<
  Offer,
  string,
  OfferThunkConfig
>(
  'offer/fetch',
  async (offerId, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<Offer>(`/offers/${offerId}`);
      return data;
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        error.response &&
        typeof error.response === 'object' &&
        'status' in error.response &&
        error.response.status === 404
      ) {
        return rejectWithValue(404);
      }

      throw error;
    }
  },
);

export const fetchNearOffers = createAsyncThunk<
  Offer[],
  string,
  ThunkExtra
>(
  'offer/fetchNear',
  async (offerId, { extra: api }) => {
    const { data } = await api.get<Offer[]>(
      `/offers/${offerId}/nearby`
    );

    return data;
  },
);

export const fetchReviews = createAsyncThunk<
  Review[],
  string,
  ThunkExtra
>(
  'reviews/fetch',
  async (offerId, { extra: api }) => {
    const { data } = await api.get<Review[]>(
      `/comments/${offerId}`
    );

    return data;
  },
);

export const postReview = createAsyncThunk<
  Review,
  { offerId: string; review: NewReview },
  ThunkExtra
>(
  'reviews/post',
  async ({ offerId, review }, { extra: api }) => {
    const { data } = await api.post<Review>(
      `/comments/${offerId}`,
      review
    );

    return data;
  },
);

export const checkAuth = createAsyncThunk<
  AuthInfo,
  undefined,
  ThunkExtra
>(
  'user/checkAuth',
  async (_arg, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.get<AuthInfo>('/login');
      return data;
    } catch (error) {
      return rejectWithValue(getErrorStatus(error));
    }
  },
);

export const login = createAsyncThunk<
  AuthInfo,
  LoginData,
  ThunkExtra
>(
  'user/login',
  async ({ email, password }, { extra: api, rejectWithValue }) => {
    try {
      const { data } = await api.post<AuthInfo>('/login', {
        email,
        password,
      });

      saveToken(data.token);
      return data;
    } catch (error) {
      return rejectWithValue(getErrorStatus(error));
    }
  },
);

export const logout = createAction('user/logout');
