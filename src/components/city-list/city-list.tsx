import { memo } from 'react';

import type { City } from '../../types/offer';
import './city-list.css';

type CityListProps = {
  cities: City[];
  currentCity: City;
  onCityChange: (city: City) => void;
};

function CityList({
  cities,
  currentCity,
  onCityChange,
}: CityListProps) {
  return (
    <section className="locations container">
      <ul className="locations__list tabs__list">
        {cities.map((city) => (
          <li className="locations__item" key={city.name}>
            <button
              className={`button locations__item-link tabs__item${
                city.name === currentCity.name ? ' tabs__item--active' : ''
              }`}
              type="button"
              onClick={() => onCityChange(city)}
            >
              <span>{city.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default memo(CityList);
