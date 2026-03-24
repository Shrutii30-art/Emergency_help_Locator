import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// This fixes a known bug in React-Leaflet where marker icons don't load automatically
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function MapDisplay({ resources }) {
  // Centered on the coordinates shown in your screenshot
  const centerPosition = [20.3528, 85.8184];

  return (
    <MapContainer center={centerPosition} zoom={15} style={{ height: "500px", width: "100%" }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />
      {resources && resources.map((res, index) => (
        <Marker key={index} position={[res.lat, res.lon]}>
          <Popup>
            <strong>{res.name}</strong><br />
            Type: {res.type}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}