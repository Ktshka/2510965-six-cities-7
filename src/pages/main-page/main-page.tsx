import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import CityList from '../../components/city-list/city-list';
import Map from '../../components/map/map';
import OffersList from '../../components/offer-list/offer-list';
import SortingOptions from '../../components/sorting-options/sorting-options';
import Spinner from '../../components/spinner/spinner';

import { CITIES, SortType } from '../../const';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { changeCity } from '../../store/action';
import { City } from '../../types/offer';

function MainPage() {
  const dispatch = useAppDispatch();

  const city = useAppSelector((state) => state.city);
  const offers = useAppSelector((state) => state.offers);
  const isOffersLoading = useAppSelector(
    (state) => state.isOffersLoading
  );

  const [activeSortType, setActiveSortType] = useState<SortType>(
    SortType.Popular
  );

  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);

  // Отбираем предложения выбранного города.
  const cityOffers = useMemo(
    () => offers.filter((offer) => offer.city.name === city.name),
    [offers, city.name]
  );

  // Сортируем предложения в зависимости от выбранного варианта.
  // Исходный массив предложений не изменяется.
  const sortedOffers = useMemo(() => {
    const offersToSort = [...cityOffers];

    switch (activeSortType) {
      case SortType.PriceLowToHigh:
        return offersToSort.sort(
          (offerA, offerB) => offerA.price - offerB.price
        );

      case SortType.PriceHighToLow:
        return offersToSort.sort(
          (offerA, offerB) => offerB.price - offerA.price
        );

      case SortType.TopRated:
        return offersToSort.sort(
          (offerA, offerB) => offerB.rating - offerA.rating
        );

      case SortType.Popular:
      default:
        return offersToSort;
    }
  }, [cityOffers, activeSortType]);

  // Обработчик выбора города.
  const handleCityChange = (newCity: City) => {
    dispatch(changeCity(newCity));
    setActiveOfferId(null);
  };

  // Обработчик выбора варианта сортировки.
  const handleSortTypeChange = (sortType: SortType) => {
    setActiveSortType(sortType);
  };

  // Обработчик наведения на карточку предложения.
  const handleActiveOfferChange = (offerId: string | null) => {
    setActiveOfferId(offerId);
  };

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
                <li className="header__nav-item user">
                  <Link
                    className="header__nav-link header__nav-link--profile"
                    to="/favorites"
                  >
                    <div className="header__avatar-wrapper user__avatar-wrapper">
                    </div>

                    <span className="header__user-name user__name">
                      Oliver.conner@gmail.com
                    </span>

                    <span className="header__favorite-count">3</span>
                  </Link>
                </li>

                <li className="header__nav-item">
                  <Link className="header__nav-link" to="/login">
                    <span className="header__signout">Sign out</span>
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="page__main page__main--index">
        <h1 className="visually-hidden">Cities</h1>

        <div className="tabs">
          <CityList
            cities={CITIES}
            currentCity={city}
            onCityChange={handleCityChange}
          />
        </div>

        <div className="cities">
          <div className="cities__places-container container">
            <section className="cities__places places">
              <h2 className="visually-hidden">Places</h2>

              <b className="places__found">
                {cityOffers.length} places to stay in {city.name}
              </b>

              <SortingOptions
                activeSortType={activeSortType}
                onSortTypeChange={handleSortTypeChange}
              />

              {isOffersLoading ? (
                <Spinner />
              ) : (
                <OffersList
                  offers={sortedOffers}
                  onActiveOfferChange={handleActiveOfferChange}
                />
              )}
            </section>

            <div className="cities__right-section">
              {!isOffersLoading && (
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
