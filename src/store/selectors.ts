import { createSelector } from '@reduxjs/toolkit';

import { SortType } from '../const';
import type { Offer } from '../types/offer';
import type { RootState } from './index';

export const selectCity = (state: RootState) =>
  state.offers.city;

export const selectOffers = (state: RootState) =>
  state.offers.offers;

export const selectFavoriteOffers = (state: RootState) =>
  state.offers.favoriteOffers;

export const selectFavoriteOffersCount = createSelector(
  [selectFavoriteOffers],
  (favoriteOffers) => favoriteOffers.length,
);

export const selectIsOffersLoading = (state: RootState) =>
  state.offers.isOffersLoading;

export const selectAuthorizationStatus = (state: RootState) =>
  state.user.authorizationStatus;

export const selectUser = (state: RootState) =>
  state.user.user;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) =>
    offers.filter((offer: Offer) => offer.city.name === city.name),
);

export const selectSortedOffers = createSelector(
  [
    selectCityOffers,
    (_state: RootState, sortType: SortType) => sortType,
  ],
  (offers, sortType) => {
    const offersToSort = [...offers];

    switch (sortType) {
      case SortType.PriceLowToHigh:
        return offersToSort.sort(
          (offerA: Offer, offerB: Offer) => offerA.price - offerB.price,
        );

      case SortType.PriceHighToLow:
        return offersToSort.sort(
          (offerA: Offer, offerB: Offer) => offerB.price - offerA.price,
        );

      case SortType.TopRated:
        return offersToSort.sort(
          (offerA: Offer, offerB: Offer) => offerB.rating - offerA.rating,
        );

      case SortType.Popular:
      default:
        return offersToSort;
    }
  },
);

export const selectOffer = (state: RootState) =>
  state.offerPage.offer;

export const selectNearOffers = (state: RootState) =>
  state.offerPage.nearOffers;

export const selectReviews = (state: RootState) =>
  state.offerPage.reviews;

export const selectIsOfferLoading = (state: RootState) =>
  state.offerPage.isOfferLoading;

export const selectIsOfferNotFound = (state: RootState) =>
  state.offerPage.isOfferNotFound;

export const selectIsReviewSending = (state: RootState) =>
  state.offerPage.isReviewSending;
