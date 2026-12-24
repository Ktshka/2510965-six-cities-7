import { useCallback } from 'react';
import { Link } from 'react-router-dom';

import { AuthorizationStatus } from '../../const';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { logoutUser } from '../../store/action';
import {
  selectAuthorizationStatus,
  selectFavoriteOffersCount,
  selectUser,
} from '../../store/selectors';

function UserMenu() {
  const dispatch = useAppDispatch();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const favoriteOffersCount = useAppSelector(selectFavoriteOffersCount);
  const user = useAppSelector(selectUser);

  const handleLogout = useCallback(() => {
    void dispatch(logoutUser());
  }, [dispatch]);

  if (authorizationStatus === AuthorizationStatus.Auth) {
    return (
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
          <button
            className="header__nav-link"
            type="button"
            onClick={handleLogout}
          >
            <span className="header__signout">Sign out</span>
          </button>
        </li>
      </>
    );
  }

  return (
    <li className="header__nav-item">
      <Link
        className="header__nav-link header__nav-link--profile"
        to="/login"
      >
        <span className="header__login">Sign in</span>
      </Link>
    </li>
  );
}

export default UserMenu;
