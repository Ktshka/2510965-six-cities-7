import { createReducer } from '@reduxjs/toolkit';

import type { Offer } from '../types/offer';
import type { Review } from '../types/review';

import {
  changeFavoriteStatus,
  fetchNearOffers,
  fetchOffer,
  fetchReviews,
  logout,
  postReview,
} from './action';

type OfferPageState = {
  offer: Offer | null;
  nearOffers: Offer[];
  reviews: Review[];
  isOfferLoading: boolean;
  isOfferNotFound: boolean;
  isReviewSending: boolean;
};

const initialState: OfferPageState = {
  offer: null,
  nearOffers: [],
  reviews: [],
  isOfferLoading: false,
  isOfferNotFound: false,
  isReviewSending: false,
};

export const offerReducer = createReducer(initialState, (builder) =>
  builder
    .addCase(fetchOffer.pending, (state) => {
      state.offer = null;
      state.nearOffers = [];
      state.reviews = [];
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
    .addCase(fetchNearOffers.fulfilled, (state, action) => {
      state.nearOffers = action.payload;
    })
    .addCase(fetchReviews.fulfilled, (state, action) => {
      state.reviews = action.payload;
    })
    .addCase(postReview.pending, (state) => {
      state.isReviewSending = true;
    })
    .addCase(postReview.fulfilled, (state, action) => {
      state.reviews.unshift(action.payload);
      state.isReviewSending = false;
    })
    .addCase(postReview.rejected, (state) => {
      state.isReviewSending = false;
    })
    .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
      const updatedOffer = {
        ...action.payload,
        isFavorite: action.meta.arg.status === 1,
      };

      if (state.offer?.id === updatedOffer.id) {
        state.offer = updatedOffer;
      }

      state.nearOffers = state.nearOffers.map((offer) =>
        offer.id === updatedOffer.id ? updatedOffer : offer,
      );
    })
    .addCase(logout, (state) => {
      if (state.offer) {
        state.offer.isFavorite = false;
      }

      state.nearOffers = state.nearOffers.map((offer) => ({
        ...offer,
        isFavorite: false,
      }));
    }),
);
