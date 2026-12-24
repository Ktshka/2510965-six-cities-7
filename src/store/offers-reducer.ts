import { createReducer } from '@reduxjs/toolkit';

import { DEFAULT_CITY } from '../const';
import type { City, Offer } from '../types/offer';

import {
  changeCity,
  changeFavoriteStatus,
  fetchFavoriteOffers,
  fetchOffers,
  fillOffers,
  logout,
} from './action';

type OffersState = {
  city: City;
  offers: Offer[];
  favoriteOffers: Offer[];
  isOffersLoading: boolean;
};

const initialState: OffersState = {
  city: DEFAULT_CITY,
  offers: [],
  favoriteOffers: [],
  isOffersLoading: false,
};

export const offersReducer = createReducer(initialState, (builder) =>
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(fillOffers, (state, action) => {
      state.offers = action.payload;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.isOffersLoading = true;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload.map((offer) => ({
        ...offer,
        isFavorite:
          offer.isFavorite ||
          state.favoriteOffers.some(
            (favoriteOffer) => favoriteOffer.id === offer.id,
          ),
      }));
      state.isOffersLoading = false;
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.isOffersLoading = false;
    })
    .addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
      state.favoriteOffers = action.payload;

      const favoriteIds = new Set(
        action.payload.map((offer) => offer.id),
      );

      state.offers = state.offers.map((offer) => ({
        ...offer,
        isFavorite: favoriteIds.has(offer.id),
      }));
    })
    .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
      const updatedOffer = {
        ...action.payload,
        isFavorite: action.meta.arg.status === 1,
      };

      state.offers = state.offers.map((offer) =>
        offer.id === updatedOffer.id ? updatedOffer : offer,
      );

      if (updatedOffer.isFavorite) {
        const alreadyInFavorites = state.favoriteOffers.some(
          (offer) => offer.id === updatedOffer.id,
        );

        if (alreadyInFavorites) {
          state.favoriteOffers = state.favoriteOffers.map((offer) =>
            offer.id === updatedOffer.id ? updatedOffer : offer,
          );
        } else {
          state.favoriteOffers.push(updatedOffer);
        }
      } else {
        state.favoriteOffers = state.favoriteOffers.filter(
          (offer) => offer.id !== updatedOffer.id,
        );
      }
    })
    .addCase(logout, (state) => {
      state.favoriteOffers = [];

      state.offers = state.offers.map((offer) => ({
        ...offer,
        isFavorite: false,
      }));
    }),
);
