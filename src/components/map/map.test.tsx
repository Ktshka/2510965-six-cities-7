import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import Map from './map';
import type { City, Offer } from '../../types/offer';

const mocks = vi.hoisted(() => {
  const defaultIcon = { name: 'default-icon' };
  const activeIcon = { name: 'active-icon' };

  return {
    useMap: vi.fn<
      [ref: { current: HTMLElement | null }, city: City],
      unknown
    >(),
    icon: vi.fn((options: { iconUrl: string }) =>
      options.iconUrl === '/img/pin-active.svg'
        ? activeIcon
        : defaultIcon
    ),
    marker: vi.fn(),
    layerGroup: vi.fn(),
    defaultIcon,
    activeIcon,
    map: {
      removeLayer: vi.fn(),
    },
    markersLayer: {
      addTo: vi.fn(),
    },
  };
});

vi.mock('../../hooks/use-map', () => ({
  default: mocks.useMap,
}));

vi.mock('leaflet', () => ({
  default: {
    icon: mocks.icon,
    marker: mocks.marker,
    layerGroup: mocks.layerGroup,
  },
}));

const mockCity: City = {
  name: 'Paris',
  location: {
    latitude: 48.8566,
    longitude: 2.3522,
    zoom: 12,
  },
};

const mockOffers: Offer[] = [
  {
    id: 'offer-1',
    title: 'Beautiful apartment',
    type: 'apartment',
    price: 120,
    city: mockCity,
    location: {
      latitude: 48.8566,
      longitude: 2.3522,
      zoom: 12,
    },
    isFavorite: false,
    isPremium: true,
    rating: 4.5,
    previewImage: 'image-1.jpg',
    images: [],
    description: '',
    bedrooms: 1,
    maxAdults: 2,
    goods: [],
    host: {
      name: 'John',
      avatarUrl: 'avatar.jpg',
      isPro: false,
    },
  },
  {
    id: 'offer-2',
    title: 'Cozy room',
    type: 'room',
    price: 80,
    city: mockCity,
    location: {
      latitude: 50.9384,
      longitude: 6.9599,
      zoom: 12,
    },
    isFavorite: false,
    isPremium: false,
    rating: 4,
    previewImage: 'image-2.jpg',
    images: [],
    description: '',
    bedrooms: 1,
    maxAdults: 1,
    goods: [],
    host: {
      name: 'Jane',
      avatarUrl: 'avatar-2.jpg',
      isPro: false,
    },
  },
];

describe('Component: Map', () => {
  const marker1 = {
    addTo: vi.fn(),
    setIcon: vi.fn(),
  };

  const marker2 = {
    addTo: vi.fn(),
    setIcon: vi.fn(),
  };

  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();

    mocks.useMap.mockReturnValue(mocks.map);

    mocks.markersLayer.addTo.mockReturnValue(mocks.markersLayer);

    mocks.layerGroup.mockReturnValue(mocks.markersLayer);

    mocks.marker
      .mockReturnValueOnce(marker1)
      .mockReturnValueOnce(marker2);
  });

  it('renders map section with correct class names', () => {
    const { container } = render(
      <Map
        city={mockCity}
        offers={[]}
        className="cities__map"
        activeOfferId={null}
      />,
    );

    expect(container.querySelector('section')).toHaveClass(
      'cities__map',
      'map',
    );
  });

  it('calls useMap with map ref and current city', () => {
    render(
      <Map
        city={mockCity}
        offers={[]}
        className="cities__map"
        activeOfferId={null}
      />,
    );

    expect(mocks.useMap).toHaveBeenCalledTimes(1);

    const mapRef = mocks.useMap.mock.calls[0]?.[0];

    expect(mapRef?.current).toBeInstanceOf(HTMLElement);
    expect(mocks.useMap).toHaveBeenCalledWith(mapRef, mockCity);
  });

  it('creates markers for all offers', () => {
    render(
      <Map
        city={mockCity}
        offers={mockOffers}
        className="cities__map"
        activeOfferId={null}
      />,
    );

    expect(mocks.marker).toHaveBeenCalledTimes(2);
  });

  it('creates markers with correct offer coordinates', () => {
    render(
      <Map
        city={mockCity}
        offers={mockOffers}
        className="cities__map"
        activeOfferId={null}
      />,
    );

    expect(mocks.marker).toHaveBeenNthCalledWith(
      1,
      { lat: 48.8566, lng: 2.3522 },
      { icon: mocks.defaultIcon },
    );

    expect(mocks.marker).toHaveBeenNthCalledWith(
      2,
      { lat: 50.9384, lng: 6.9599 },
      { icon: mocks.defaultIcon },
    );
  });

  it('adds markers to the markers layer', () => {
    render(
      <Map
        city={mockCity}
        offers={mockOffers}
        className="cities__map"
        activeOfferId={null}
      />,
    );

    expect(mocks.layerGroup).toHaveBeenCalledTimes(1);
    expect(mocks.markersLayer.addTo).toHaveBeenCalledWith(mocks.map);
    expect(marker1.addTo).toHaveBeenCalledWith(mocks.markersLayer);
    expect(marker2.addTo).toHaveBeenCalledWith(mocks.markersLayer);
  });

  it('sets active icon for the active offer marker', () => {
    render(
      <Map
        city={mockCity}
        offers={mockOffers}
        className="cities__map"
        activeOfferId="offer-1"
      />,
    );

    expect(marker1.setIcon).toHaveBeenCalledWith(mocks.activeIcon);
    expect(marker2.setIcon).toHaveBeenCalledWith(mocks.defaultIcon);
  });

  it('removes markers layer when component unmounts', () => {
    const { unmount } = render(
      <Map
        city={mockCity}
        offers={mockOffers}
        className="cities__map"
        activeOfferId={null}
      />,
    );

    unmount();

    expect(mocks.map.removeLayer).toHaveBeenCalledWith(
      mocks.markersLayer,
    );
  });

  it('does not create markers when map is null', () => {
    mocks.useMap.mockReturnValue(null);

    render(
      <Map
        city={mockCity}
        offers={mockOffers}
        className="cities__map"
        activeOfferId={null}
      />,
    );

    expect(mocks.layerGroup).not.toHaveBeenCalled();
    expect(mocks.marker).not.toHaveBeenCalled();
  });
});
