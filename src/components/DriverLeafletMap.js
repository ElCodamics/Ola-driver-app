import React, { useRef, useEffect, memo } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import theme from '../constants/theme';

/**
 * DriverLeafletMap – OpenStreetMap (Leaflet.js) rendered inside a WebView.
 * Props:
 *   userLocation    : { latitude, longitude }  – driver's current position
 *   markerLocation  : { latitude, longitude }  – pickup (green) or drop (red) pin
 *   markerType      : 'pickup' | 'drop'        – controls pin colour
 *   markerLabel     : string                   – popup text for the marker
 *   zoom            : number  (default 15)
 *   mapStyle        : RN style object (default flex:1)
 */
const DriverLeafletMap = ({
  userLocation,
  markerLocation,
  markerType = 'pickup',
  markerLabel = '',
  routeCoordinates = null,
  zoom = 15,
  mapStyle = { flex: 1 },
}) => {
  const webRef = useRef(null);

  const centerLat = userLocation?.latitude  ?? 20.5937;
  const centerLng = userLocation?.longitude ?? 78.9629;

  const pinColour = markerType === 'drop' ? 'red' : 'green';

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { background:#EEF1F5; }
    #map { width:100vw; height:100vh; }
    .leaflet-control-attribution { display:none!important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl:false, attributionControl:false })
               .setView([${centerLat}, ${centerLng}], ${zoom});

    L.tileLayer('https://{s}.tile.openstreetmap.de/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);

    /* ---- icons ---- */
    function icon(color) {
      return L.icon({
        iconUrl: 'https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-' + color + '.png',
        iconSize: [25,41], iconAnchor: [12,41], popupAnchor:[1,-34]
      });
    }

    var userMarker   = null;
    var targetMarker = null;

    function setUserLocation(lat, lng) {
      if (!userMarker) {
        userMarker = L.marker([lat, lng], { icon: icon('blue') }).addTo(map);
      } else {
        userMarker.setLatLng([lat, lng]);
      }
      map.setView([lat, lng], map.getZoom());
    }

    function setTargetMarker(lat, lng, color, label) {
      if (targetMarker) map.removeLayer(targetMarker);
      targetMarker = L.marker([lat, lng], { icon: icon(color) })
                      .bindPopup(label)
                      .addTo(map);
    }

    var routePolyline = null;
    function drawRoute(coordsString) {
      try {
        var coords = JSON.parse(decodeURIComponent(coordsString));
        if (routePolyline) map.removeLayer(routePolyline);
        if (coords && coords.length > 0) {
          routePolyline = L.polyline(coords, { color: '#007AFF', weight: 5, opacity: 0.8 }).addTo(map);
          map.fitBounds(routePolyline.getBounds(), { padding: [60, 60] });
        }
      } catch(e) {}
    }

    function fitBothMarkers() {
      if (routePolyline) return; // If route exists, bounds are handled by route drawing
      if (userMarker && targetMarker) {
        var bounds = L.latLngBounds(userMarker.getLatLng(), targetMarker.getLatLng());
        map.fitBounds(bounds, { padding:[60, 60] });
      }
    }

    /* initial render */
    ${userLocation ? `setUserLocation(${userLocation.latitude}, ${userLocation.longitude});` : ''}
    ${markerLocation ? `setTargetMarker(${markerLocation.latitude}, ${markerLocation.longitude}, '${pinColour}', '${markerLabel.replace(/'/g,"\\'")}');` : ''}
    ${routeCoordinates ? `drawRoute('${encodeURIComponent(JSON.stringify(routeCoordinates))}');` : ''}
    ${userLocation && markerLocation && !routeCoordinates ? 'fitBothMarkers();' : ''}
  </script>
</body>
</html>`;

  /* Sync updates after initial render */
  useEffect(() => {
    if (!webRef.current) return;
    let js = '';
    if (userLocation) {
      js += `setUserLocation(${userLocation.latitude}, ${userLocation.longitude});`;
    }
    if (markerLocation) {
      js += `setTargetMarker(${markerLocation.latitude}, ${markerLocation.longitude}, '${pinColour}', '${markerLabel.replace(/'/g,"\\'")}');`;
    }
    if (routeCoordinates) {
      js += `drawRoute('${encodeURIComponent(JSON.stringify(routeCoordinates))}');`;
    } else if (userLocation && markerLocation) {
      js += `fitBothMarkers();`;
    }
    if (js) webRef.current.injectJavaScript(js + ' true;');
  }, [userLocation, markerLocation, routeCoordinates, pinColour, markerLabel]);

  return (
    <View style={mapStyle}>
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        renderLoading={() => (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#000" />
          </View>
        )}
        startInLoadingState
        style={styles.webview}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  webview: { flex: 1, backgroundColor: 'transparent' },
  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.greyLayout,
  },
});

export default memo(DriverLeafletMap);
