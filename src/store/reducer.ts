import { createReducer } from '@reduxjs/toolkit';

import { DEFAULT_CITY, AuthorizationStatus } from '../const';
import type { City, Offer } from '../types/offer';
import type { AuthInfo } from '../types/auth-info';
import type { Review } from '../types/review';

import {
  changeCity,
  fillOffers,
  fetchOffers,
  fetchOffer,
  fetchNearbyOffers,
  fetchReviews,
  postReview,
  checkAuth,
  login,
  logout,
} from './action';

type State = {
  city: City;
  offers: Offer[];
  isOffersLoading: boolean;

  offer: Offer | null;
  nearOffers: Offer[];
  reviews: Review[];
  isOfferLoading: boolean;
  isOfferNotFound: boolean;
  isReviewsLoading: boolean;
  isReviewSending: boolean;
  reviewSendingError: boolean;

  authorizationStatus: AuthorizationStatus;
  user: AuthInfo | null;
};

const initialState: State = {
  city: DEFAULT_CITY,
  offers: [],
  isOffersLoading: false,

  offer: null,
  nearOffers: [],
  reviews: [],
  isOfferLoading: false,
  isOfferNotFound: false,
  isReviewsLoading: false,
  isReviewSending: false,
  reviewSendingError: false,

  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
};

export const reducer = createReducer(initialState, (builder) =>
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(fillOffers, (state, action) => {
      state.offers = action.payload;
    })

    // Список предложений
    .addCase(fetchOffers.pending, (state) => {
      state.isOffersLoading = true;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.isOffersLoading = false;
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.isOffersLoading = false;
    })

    // Одно предложение
    .addCase(fetchOffer.pending, (state) => {
      state.offer = null;
      state.isOfferLoading = true;
      state.isOfferNotFound = false;
    })
    .addCase(fetchOffer.fulfilled, (state, action) => {
      state.offer = action.payload;
      state.isOfferLoading = false;
      state.isOfferNotFound = false;
    })
    .addCase(fetchOffer.rejected, (state, action) => {
      state.isOfferLoading = false;
      state.isOfferNotFound = action.payload === 404;
    })

    // Предложения неподалёку
    .addCase(fetchNearbyOffers.fulfilled, (state, action) => {
      state.nearOffers = action.payload;
    })

    // Комментарии
    .addCase(fetchReviews.pending, (state) => {
      state.isReviewsLoading = true;
    })
    .addCase(fetchReviews.fulfilled, (state, action) => {
      state.reviews = action.payload;
      state.isReviewsLoading = false;
    })
    .addCase(fetchReviews.rejected, (state) => {
      state.isReviewsLoading = false;
    })

    // Отправка комментария
    .addCase(postReview.pending, (state) => {
      state.isReviewSending = true;
      state.reviewSendingError = false;
    })
    .addCase(postReview.fulfilled, (state, action) => {
      state.reviews.push(action.payload);
      state.isReviewSending = false;
      state.reviewSendingError = false;
    })
    .addCase(postReview.rejected, (state) => {
      state.isReviewSending = false;
      state.reviewSendingError = true;
    })

    // Проверка авторизации
    .addCase(checkAuth.fulfilled, (state, action) => {
      state.authorizationStatus = AuthorizationStatus.Auth;
      state.user = action.payload;
    })
    .addCase(checkAuth.rejected, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
      state.user = null;
    })

    // Вход
    .addCase(login.fulfilled, (state, action) => {
      state.authorizationStatus = AuthorizationStatus.Auth;
      state.user = action.payload;
    })
    .addCase(login.rejected, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
      state.user = null;
    })

    // Выход
    .addCase(logout, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
      state.user = null;
    }),
);
