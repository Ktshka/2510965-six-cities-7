import { useEffect, useRef } from 'react';
import leaflet from 'leaflet';
import 'leaflet/dist/leaflet.css';

import useMap from '../../hooks/use-map';
import { City, Offer } from '../../types/offer';

type MapProps = {
  city: City;
  offers: Offer[];
  className: string;
  activeOfferId: string | null;
};

const defaultMarkerIcon = leaflet.icon({
  iconUrl: '/img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

const activeMarkerIcon = leaflet.icon({
  iconUrl: '/img/pin-active.svg',
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

function Map({ city, offers, className, activeOfferId }: MapProps) {
  const mapRef = useRef<HTMLElement | null>(null);
  const map = useMap(mapRef, city);

  // Храним маркеры по ID предложения.
  const markersRef = useRef<Record<string, leaflet.Marker>>({});

  useEffect(() => {
    if (map === null) {
      return;
    }

    const markersLayer = leaflet.layerGroup().addTo(map);
    const markers: Record<string, leaflet.Marker> = {};

    offers.forEach((offer) => {
      const marker = leaflet.marker(
        {
          lat: offer.location.latitude,
          lng: offer.location.longitude,
        },
        { icon: defaultMarkerIcon }
      );

      marker.addTo(markersLayer);
      markers[offer.id] = marker;
    });

    markersRef.current = markers;

    return () => {
      map.removeLayer(markersLayer);
      markersRef.current = {};
    };
  }, [map, offers]);

  useEffect(() => {
    Object.entries(markersRef.current).forEach(([offerId, marker]) => {
      marker.setIcon(
        offerId === activeOfferId ? activeMarkerIcon : defaultMarkerIcon
      );
    });
  }, [activeOfferId]);

  return (
    <section
      className={`${className} map`}
      ref={mapRef}
    />
  );
}

export default Map;
