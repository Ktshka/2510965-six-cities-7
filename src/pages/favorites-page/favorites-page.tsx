import { Link } from 'react-router-dom';

import OfferCard from '../../components/offer-card/offer-card';
import { AuthorizationStatus } from '../../const';
import { useAppSelector } from '../../hooks';
import {
  selectAuthorizationStatus,
  selectFavoriteOffers,
  selectFavoriteOffersCount,
  selectUser,
} from '../../store/selectors';
import type { Offer } from '../../types/offer';

function FavoritesPage() {
  const favoriteOffers = useAppSelector(selectFavoriteOffers);
  const favoriteOffersCount = useAppSelector(selectFavoriteOffersCount);
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const user = useAppSelector(selectUser);

  const offersByCity = favoriteOffers.reduce<Record<string, Offer[]>>(
    (acc, offer) => {
      const cityName = offer.city.name;

      if (!acc[cityName]) {
        acc[cityName] = [];
      }

      acc[cityName].push(offer);
      return acc;
    },
    {},
  );

  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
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
                {authorizationStatus === AuthorizationStatus.Auth && (
                  <>
                    <li className="header__nav-item user">
                      <Link
                        className="header__nav-link header__nav-link--profile"
                        to="/favorites"
                      >
                        <div className="header__avatar-wrapper user__avatar-wrapper" />
                        <span className="header__user-name user__name">
                          {user?.email}
                        </span>
                        <span className="header__favorite-count">
                          {favoriteOffersCount}
                        </span>
                      </Link>
                    </li>

                    <li className="header__nav-item">
                      <Link className="header__nav-link" to="/login">
                        <span className="header__signout">Sign out</span>
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main
        className={`page__main page__main--favorites${
          favoriteOffers.length === 0 ? ' page__main--favorites-empty' : ''
        }`}
      >
        <div className="page__favorites-container container">
          {favoriteOffers.length === 0 ? (
            <section className="favorites favorites--empty">
              <h1 className="visually-hidden">Favorites (empty)</h1>
              <div className="favorites__status-wrapper">
                <b className="favorites__status">Nothing yet saved.</b>
                <p className="favorites__status-description">
                  Save properties to narrow down search or plan your future
                  trips.
                </p>
              </div>
            </section>
          ) : (
            <section className="favorites">
              <h1 className="favorites__title">Saved listing</h1>
              <ul className="favorites__list">
                {Object.entries(offersByCity).map(([cityName, cityOffers]) => (
                  <li
                    className="favorites__locations-items"
                    key={cityName}
                  >
                    <div className="favorites__locations locations locations--current">
                      <div className="locations__item">
                        <Link className="locations__item-link" to="/">
                          <span>{cityName}</span>
                        </Link>
                      </div>
                    </div>

                    <div className="favorites__places">
                      {cityOffers.map((offer) => (
                        <OfferCard
                          key={offer.id}
                          offer={offer}
                          variant="favorites"
                        />
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>

      <footer className="footer container">
        <Link className="footer__logo-link" to="/">
          <img
            className="footer__logo"
            src="/img/logo.svg"
            alt="6 cities logo"
            width="64"
            height="33"
          />
        </Link>
      </footer>
    </div>
  );
}

export default FavoritesPage;
