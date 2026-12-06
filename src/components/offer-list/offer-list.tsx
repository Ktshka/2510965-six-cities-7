import { memo } from 'react';

import OfferCard from '../offer-card/offer-card';
import type { Offer } from '../../types/offer';

export type OffersListVariant = 'cities' | 'near-places';

type OffersListProps = {
  offers: Offer[];
  variant?: OffersListVariant;
  onActiveOfferChange?: (offerId: string | null) => void;
};

const LIST_CLASS_NAMES: Record<OffersListVariant, string> = {
  cities: 'cities__places-list places__list tabs__content',
  'near-places': 'near-places__list places__list',
};

function OffersList({
  offers,
  variant = 'cities',
  onActiveOfferChange,
}: OffersListProps) {
  return (
    <div className={LIST_CLASS_NAMES[variant]}>
      {offers.map((offer) => (
        <OfferCard
          key={offer.id}
          offer={offer}
          variant={variant}
          onActiveOfferChange={onActiveOfferChange}
        />
      ))}
    </div>
  );
}

export default memo(OffersList);
