import { renderHook, waitFor } from '@testing-library/react';
import type { MutableRefObject } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import leaflet from 'leaflet';

import type { City } from '../types/offer';
import useMap from './use-map';

const mocks = vi.hoisted(() => ({
  mapInstance: {
    setView: vi.fn(),
  },
  tileLayerInstance: {
    addTo: vi.fn(),
  },
}));

vi.mock('leaflet', () => ({
  default: {
    map: vi.fn(() => mocks.mapInstance),
    tileLayer: vi.fn(() => mocks.tileLayerInstance),
  },
}));

const mockCity: City = {
  name: 'Amsterdam',
  location: {
    latitude: 52.374,
    longitude: 4.889,
    zoom: 13,
  },
};

const anotherCity: City = {
  name: 'Paris',
  location: {
    latitude: 48.8566,
    longitude: 2.3522,
    zoom: 12,
  },
};

const createMapRef = (
  element: HTMLElement | null,
): MutableRefObject<HTMLElement | null> => ({
  current: element,
});

describe('Hook: useMap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a map and adds a tile layer', async () => {
    const mapElement = document.createElement('div');
    const mapRef = createMapRef(mapElement);

    renderHook(() => useMap(mapRef, mockCity));

    await waitFor(() => {
      expect(leaflet.map).toHaveBeenCalledWith(mapElement, {
        center: {
          lat: mockCity.location.latitude,
          lng: mockCity.location.longitude,
        },
        zoom: mockCity.location.zoom,
      });
    });

    expect(leaflet.tileLayer).toHaveBeenCalledWith(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
    );

    expect(mocks.tileLayerInstance.addTo).toHaveBeenCalledWith(
      mocks.mapInstance,
    );
  });

  it('changes map view when the city changes', async () => {
    const mapElement = document.createElement('div');
    const mapRef = createMapRef(mapElement);

    const { rerender } = renderHook(
      ({ city }) => useMap(mapRef, city),
      {
        initialProps: {
          city: mockCity,
        },
      },
    );

    await waitFor(() => {
      expect(leaflet.map).toHaveBeenCalledTimes(1);
    });

    rerender({
      city: anotherCity,
    });

    await waitFor(() => {
      expect(mocks.mapInstance.setView).toHaveBeenLastCalledWith(
        {
          lat: anotherCity.location.latitude,
          lng: anotherCity.location.longitude,
        },
        anotherCity.location.zoom,
      );
    });

    expect(leaflet.map).toHaveBeenCalledTimes(1);
  });

  it('does not create a map when the element is null', () => {
    const mapRef = createMapRef(null);

    renderHook(() => useMap(mapRef, mockCity));

    expect(leaflet.map).not.toHaveBeenCalled();
    expect(leaflet.tileLayer).not.toHaveBeenCalled();
  });
});
