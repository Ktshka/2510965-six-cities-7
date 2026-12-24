import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';

import CityList from '../../components/city-list/city-list';
import EmptyOffers from '../../components/empty-offers/empty-offers';
import Map from '../../components/map/map';
import OffersList from '../../components/offer-list/offer-list';
import SortingOptions from '../../components/sorting-options/sorting-options';
import Spinner from '../../components/spinner/spinner';
import UserMenu from '../../components/user-menu/user-menu';

import { CITIES, SortType } from '../../const';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { changeCity } from '../../store/action';
import {
  selectCity,
  selectCityOffers,
  selectIsOffersLoading,
  selectSortedOffers,
} from '../../store/selectors';
import type { City } from '../../types/offer';

function MainPage() {
  const dispatch = useAppDispatch();

  const city = useAppSelector(selectCity);
  const cityOffers = useAppSelector(selectCityOffers);
  const isOffersLoading = useAppSelector(selectIsOffersLoading);

  const [activeSortType, setActiveSortType] = useState<SortType>(
    SortType.Popular,
  );
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);

  const sortedOffers = useAppSelector((state) =>
    selectSortedOffers(state, activeSortType),
  );

  const handleCityChange = useCallback(
    (newCity: City) => {
      dispatch(changeCity(newCity));
      setActiveOfferId(null);
    },
    [dispatch],
  );

  const handleSortTypeChange = useCallback((sortType: SortType) => {
    setActiveSortType(sortType);
  }, []);

  const handleActiveOfferChange = useCallback(
    (offerId: string | null) => {
      setActiveOfferId(offerId);
    },
    [],
  );

  const isEmpty = !isOffersLoading && cityOffers.length === 0;
  const placesWord = cityOffers.length === 1 ? 'place' : 'places';

  let placesContent: JSX.Element;

  if (isOffersLoading) {
    placesContent = <Spinner />;
  } else if (isEmpty) {
    placesContent = <EmptyOffers cityName={city.name} />;
  } else {
    placesContent = (
      <>
        <b className="places__found">
          {cityOffers.length} {placesWord} to stay in {city.name}
        </b>

        <SortingOptions
          activeSortType={activeSortType}
          onSortTypeChange={handleSortTypeChange}
        />

        <OffersList
          offers={sortedOffers}
          onActiveOfferChange={handleActiveOfferChange}
        />
      </>
    );
  }

  return (
    <div className="page page--gray page--main">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link
                className="header__logo-link header__logo-link--active"
                to="/"
              >
                <img
                  className="header__logo"
                  src="/img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </Link>
            </div>

            <nav className="header__nav">
              <ul className="header__nav-list">
                <UserMenu />
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main
        className={`page__main page__main--index${
          isEmpty ? ' page__main--index-empty' : ''
        }`}
      >
        <h1 className="visually-hidden">Cities</h1>

        <div className="tabs">
          <CityList
            cities={CITIES}
            currentCity={city}
            onCityChange={handleCityChange}
          />
        </div>

        <div className="cities">
          <div
            className={`cities__places-container container${
              isEmpty ? ' cities__places-container--empty' : ''
            }`}
          >
            <section className="cities__places places">
              {placesContent}
            </section>

            <div className="cities__right-section">
              {!isOffersLoading && cityOffers.length > 0 && (
                <Map
                  city={city}
                  offers={cityOffers}
                  className="cities__map"
                  activeOfferId={activeOfferId}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default MainPage;
