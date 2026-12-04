import { createReducer } from '@reduxjs/toolkit';
import { DEFAULT_CITY } from '../const';
import { City, Offer } from '../types/offer';
import {
  changeCity,
  fillOffers,
  fetchOffers,
} from './action';

type State = {
  city: City;
  offers: Offer[];
  isOffersLoading: boolean;
};

const initialState: State = {
  city: DEFAULT_CITY,
  offers: [],
  isOffersLoading: false,
};

export const reducer = createReducer(initialState, (builder) => {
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
      state.offers = action.payload;
      state.isOffersLoading = false;
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.isOffersLoading = false;
    });
});
