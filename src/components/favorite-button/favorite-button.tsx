import { useNavigate } from 'react-router-dom';

import { AuthorizationStatus } from '../../const';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { changeFavoriteStatus } from '../../store/action';
import { selectAuthorizationStatus } from '../../store/selectors';
import type { Offer } from '../../types/offer';

type FavoriteButtonProps = {
  offer: Offer;
  variant: 'card' | 'offer';
};

function FavoriteButton({ offer, variant }: FavoriteButtonProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);

  const isOfferVariant = variant === 'offer';
  const buttonClass = isOfferVariant
    ? 'offer__bookmark-button'
    : 'place-card__bookmark-button';
  const iconClass = isOfferVariant
    ? 'offer__bookmark-icon'
    : 'place-card__bookmark-icon';

  const handleClick = () => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate('/login');
      return;
    }

    dispatch(
      changeFavoriteStatus({
        offerId: offer.id,
        status: offer.isFavorite ? 0 : 1,
      }),
    );
  };

  return (
    <button
      className={`${buttonClass} button${
        offer.isFavorite ? ` ${buttonClass}--active` : ''
      }`}
      type="button"
      onClick={handleClick}
    >
      <svg
        className={iconClass}
        width={isOfferVariant ? 31 : 18}
        height={isOfferVariant ? 33 : 19}
      >
        <use xlinkHref="#icon-bookmark" />
      </svg>

      <span className="visually-hidden">
        {offer.isFavorite ? 'In bookmarks' : 'To bookmarks'}
      </span>
    </button>
  );
}

export default FavoriteButton;
