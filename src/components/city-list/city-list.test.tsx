import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import CityList from './city-list';
import type { City } from '../../types/offer';

const mockCities: City[] = [
  {
    name: 'Paris',
    location: {
      latitude: 48.8566,
      longitude: 2.3522,
      zoom: 12,
    },
  },
  {
    name: 'Cologne',
    location: {
      latitude: 50.9384,
      longitude: 6.9599,
      zoom: 12,
    },
  },
  {
    name: 'Brussels',
    location: {
      latitude: 50.8466,
      longitude: 4.3528,
      zoom: 12,
    },
  },
];

describe('Component: CityList', () => {
  it('renders all cities', () => {
    render(
      <CityList
        cities={mockCities}
        currentCity={mockCities[0]}
        onCityChange={vi.fn()}
      />,
    );

    mockCities.forEach((city) => {
      expect(screen.getByText(city.name)).toBeInTheDocument();
    });
  });

  it('marks current city as active', () => {
    render(
      <CityList
        cities={mockCities}
        currentCity={mockCities[1]}
        onCityChange={vi.fn()}
      />,
    );

    const activeLink = screen.getByRole('button', { name: 'Cologne' });

    expect(activeLink).toHaveClass('tabs__item--active');
  });

  it('does not mark other cities as active', () => {
    render(
      <CityList
        cities={mockCities}
        currentCity={mockCities[0]}
        onCityChange={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Cologne' }),
    ).not.toHaveClass('tabs__item--active');

    expect(
      screen.getByRole('button', { name: 'Brussels' }),
    ).not.toHaveClass('tabs__item--active');
  });

  it('calls onCityChange with clicked city', () => {
    const onCityChange = vi.fn();

    render(
      <CityList
        cities={mockCities}
        currentCity={mockCities[0]}
        onCityChange={onCityChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cologne' }));

    expect(onCityChange).toHaveBeenCalledTimes(1);
    expect(onCityChange).toHaveBeenCalledWith(mockCities[1]);
  });

  it('does not call onCityChange before click', () => {
    const onCityChange = vi.fn();

    render(
      <CityList
        cities={mockCities}
        currentCity={mockCities[0]}
        onCityChange={onCityChange}
      />,
    );

    expect(onCityChange).not.toHaveBeenCalled();
  });

  it('renders cities inside locations list', () => {
    const { container } = render(
      <CityList
        cities={mockCities}
        currentCity={mockCities[0]}
        onCityChange={vi.fn()}
      />,
    );

    expect(container.querySelector('.locations__list')).toBeInTheDocument();
    expect(container.querySelectorAll('.locations__item')).toHaveLength(3);
  });
});
