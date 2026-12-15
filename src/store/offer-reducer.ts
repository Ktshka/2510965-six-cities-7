import { createReducer } from '@reduxjs/toolkit';

import type { Offer } from '../types/offer';
import type { Review } from '../types/review';

import {
  changeFavoriteStatus,
  fetchNearOffers,
  fetchOffer,
  fetchReviews,
  postReview,
} from './action';

export type OfferPageState = {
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
      state.reviews.push(action.payload);
      state.isReviewSending = false;
    })
    .addCase(postReview.rejected, (state) => {
      state.isReviewSending = false;
    })
    .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
      if (state.offer?.id === action.payload.id) {
        state.offer = {
          ...action.payload,
          isFavorite: action.meta.arg.status === 1,
        };
      }
    }),
);
