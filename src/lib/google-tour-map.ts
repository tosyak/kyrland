import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import type { ProgrammeMapRoute } from './road-culture-map';

export interface GoogleTourMapData {
  key: string;
  language: string;
  layers: { label: string; satellite: string; terrain: string };
  routes: readonly ProgrammeMapRoute[];
  stops: {
    title: string;
    dayLabel: string;
    days: number[];
    overnightDays: number[];
    coordinates: google.maps.LatLngLiteral;
  }[];
}

export async function drawGoogleTourMap(
  canvas: HTMLElement,
  data: GoogleTourMapData,
  credits: HTMLElement,
  onTilesLoaded: () => void,
  onError: () => void,
) {
  Object.assign(window, { gm_authFailure: onError });
  setOptions({ key: data.key, language: data.language });
  const [{ Map, Polyline, InfoWindow }, { AdvancedMarkerElement }, { LatLngBounds }] =
    await Promise.all([importLibrary('maps'), importLibrary('marker'), importLibrary('core')]);
  const map = new Map(canvas, {
    mapId: 'DEMO_MAP_ID',
    center: data.stops[0]?.coordinates,
    zoom: 8,
    mapTypeId: 'satellite',
    disableDefaultUI: true,
    zoomControl: true,
    fullscreenControl: true,
    gestureHandling: 'cooperative',
    clickableIcons: false,
  });
  const layerControl = document.createElement('div');
  layerControl.className = 'border-rule-strong bg-surface m-2 flex rounded-sm border';
  layerControl.setAttribute('role', 'group');
  layerControl.setAttribute('aria-label', data.layers.label);
  for (const type of ['satellite', 'terrain'] as const) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className =
      'text-ink aria-pressed:bg-accent aria-pressed:text-accent-ink min-h-11 px-3 text-sm font-medium';
    button.textContent = data.layers[type];
    const sync = () => button.setAttribute('aria-pressed', String(map.getMapTypeId() === type));
    sync();
    map.addListener('maptypeid_changed', sync);
    button.addEventListener('click', () => map.setMapTypeId(type));
    layerControl.append(button);
  }
  map.controls[google.maps.ControlPosition.TOP_LEFT]?.push(layerControl);
  map.controls[google.maps.ControlPosition.BLOCK_END_INLINE_START]?.push(credits);
  credits.hidden = false;

  const listener = map.addListener('tilesloaded', () => {
    listener.remove();
    onTilesLoaded();
  });

  const routes = data.routes.map(({ day, mode, coordinates }) => {
    const path = coordinates.map(([lat, lng]) => ({ lat, lng }));
    const cycling = mode === 'bike';
    const line = new Polyline({
      path,
      strokeWeight: 4,
      strokeColor: { road: '#204286', walk: '#92211b', bike: '#19744f' }[mode],
      strokeOpacity: mode === 'walk' ? 0 : 1,
      icons:
        mode === 'walk'
          ? [{ icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 2 }, repeat: '9px' }]
          : undefined,
      zIndex: cycling ? 4 : mode === 'walk' ? 2 : 1,
    });
    const lines = cycling
      ? [new Polyline({ path, strokeColor: '#fffcf2', strokeWeight: 7, zIndex: 3 }), line]
      : [line];
    return { day, path, lines };
  });

  const info = new InfoWindow();
  const stops = data.stops.map((stop) => {
    const label = document.createElement('span');
    label.textContent = stop.dayLabel;
    label.setAttribute('aria-hidden', 'true');

    const marker = new AdvancedMarkerElement({
      position: stop.coordinates,
      title: stop.title,
      gmpClickable: true,
      anchorTop: '-50%',
    });
    marker.append(label);
    marker.addEventListener('gmp-click', () => {
      info.setOptions({ ariaLabel: stop.title, content: document.createTextNode(stop.title) });
      info.open({ map, anchor: marker });
    });
    return { ...stop, marker, label };
  });

  return (day: number | null) => {
    info.close();
    const bounds = new LatLngBounds();
    for (const route of routes) {
      const visible = day === null || route.day === day;
      for (const line of route.lines) line.setMap(visible ? map : null);
      if (visible) route.path.forEach((point) => bounds.extend(point));
    }
    for (const stop of stops) {
      const visible = day === null || stop.days.includes(day);
      stop.marker.map = visible ? map : null;
      if (!visible) continue;
      const overnight =
        day === null ? stop.overnightDays.length > 0 : stop.overnightDays.includes(day);
      stop.label.className =
        'inline-flex min-h-6 items-center justify-center px-1.5 text-xs font-semibold ' +
        (overnight
          ? 'bg-accent text-accent-ink min-w-7 rounded-sm'
          : 'border-accent text-ink min-w-6 rounded-full border-2 bg-white');
      stop.marker.zIndex = overnight ? 2 : 1;
      bounds.extend(stop.coordinates);
    }
    if (bounds.isEmpty()) return;
    if (bounds.getNorthEast().equals(bounds.getSouthWest())) {
      map.setCenter(bounds.getCenter());
      map.setZoom(10);
    } else {
      map.fitBounds(bounds, 44);
    }
  };
}
