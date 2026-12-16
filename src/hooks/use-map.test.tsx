import { renderHook, waitFor } from '@testing-library/react';
import type { MutableRefObject } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import leaflet from 'leaflet';

import type { City } from '../types/offer';
import useMap from './use-map';

vi.mock('leaflet', () => {
  const mapInstance = {
    setView: vi.fn(),
  };

  const tileLayerInstance = {
    addTo: vi.fn(),
  };

  return {
    default: {
      map: vi.fn(() => mapInstance),
      tileLayer: vi.fn(() => tileLayerInstance),
    },
  };
});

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

    const mapInstance = vi.mocked(leaflet.map).mock.results[0].value;
    const tileLayerInstance =
      vi.mocked(leaflet.tileLayer).mock.results[0].value;

    expect(tileLayerInstance.addTo).toHaveBeenCalledWith(mapInstance);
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

    const mapInstance = vi.mocked(leaflet.map).mock.results[0].value;

    await waitFor(() => {
      expect(mapInstance.setView).toHaveBeenLastCalledWith(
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
