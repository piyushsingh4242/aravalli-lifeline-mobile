import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { COLORS, RADII } from '../theme/theme';

export interface MapMarkerPin {
  id: string;
  lat: number;
  lng: number;
  title: string;
  color: string;
  letter?: string;
}

interface OsmMapViewProps {
  centerLat: number;
  centerLng: number;
  zoom?: number;
  markers: MapMarkerPin[];
  polyline?: Array<[number, number]>;
  height?: number;
  isConnected: boolean;
  onMapTap?: (lat: number, lng: number) => void;
}

export function OsmMapView({
  centerLat,
  centerLng,
  zoom = 13,
  markers,
  polyline,
  height = 240,
  isConnected,
  onMapTap,
}: OsmMapViewProps) {
  const html = useMemo(() => {
    const safeMarkers = JSON.stringify(markers);
    const safeLine = JSON.stringify(polyline || []);
    return `<!doctype html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #e2e8f0; font-family: sans-serif; }
    .pin {
      width: 26px; height: 26px; border-radius: 50%; border: 2px solid #fff;
      color: #fff; font-weight: 700; font-size: 12px;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 6px rgba(0,0,0,0.35);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const map = L.map('map', { zoomControl: true }).setView([${centerLat}, ${centerLng}], ${zoom});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);
    const markers = ${safeMarkers};
    markers.forEach(m => {
      const icon = L.divIcon({
        className: '',
        html: '<div class="pin" style="background:' + m.color + '">' + (m.letter || '•') + '</div>',
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });
      L.marker([m.lat, m.lng], { icon }).addTo(map).bindPopup(m.title);
    });
    const line = ${safeLine};
    if (line.length >= 2) {
      const poly = L.polyline(line, { color: '#0D9488', weight: 5, opacity: 0.9 }).addTo(map);
      map.fitBounds(poly.getBounds(), { padding: [24, 24] });
    }
    map.on('click', function(e) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'tap', lat: e.latlng.lat, lng: e.latlng.lng }));
      }
    });
  </script>
</body>
</html>`;
  }, [centerLat, centerLng, zoom, markers, polyline]);

  if (!isConnected) {
    return (
      <View style={[styles.offlineBox, { height }]}>
        <Text style={styles.offlineTitle}>Offline Coordinate View (No Map Tiles)</Text>
        <Text style={styles.offlineCoords}>
          Center: {centerLat.toFixed(5)}, {centerLng.toFixed(5)}
        </Text>
        <Text style={styles.offlineSub}>
          {markers.length} plotted point(s) cached · OpenStreetMap tiles resume when network returns
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, { height }]}>
      <WebView
        source={{ html }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        onMessage={(event) => {
          try {
            const msg = JSON.parse(event.nativeEvent.data);
            if (msg?.type === 'tap' && onMapTap) {
              onMapTap(Number(msg.lat), Number(msg.lng));
            }
          } catch {
            // ignore
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.slate100,
  },
  webview: { flex: 1 },
  offlineBox: {
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.slate300,
    backgroundColor: COLORS.navy800,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offlineTitle: { color: COLORS.white, fontWeight: '700', fontSize: 14, marginBottom: 6 },
  offlineCoords: { color: COLORS.teal500, fontWeight: '700', fontSize: 15, marginBottom: 6 },
  offlineSub: { color: COLORS.slate300, fontSize: 12, textAlign: 'center' },
});
