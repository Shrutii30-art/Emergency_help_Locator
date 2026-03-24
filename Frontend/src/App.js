import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MapDisplay from './MapDisplay';
import './App.css'; // This keeps your nice purple gradient!

function App() {
  const [resources, setResources] = useState([]);
  const [sosStatus, setSosStatus] = useState('');
  const [arrivalMessage, setArrivalMessage] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [currentAlertId, setCurrentAlertId] = useState(null);
  const [userLocation, setUserLocation] = useState({ lat: 20.3528, lon: 85.8184 });

  useEffect(() => {
    // Try to get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({ lat: position.coords.latitude, lon: position.coords.longitude });
        },
        (error) => {
          console.warn('Geolocation not available, using default location', error);
        }
      );
    }

    // Fetch data from FastAPI backend
    axios.get('http://127.0.0.1:8000/nearby-help')
      .then(res => setResources(res.data))
      .catch(err => console.error(err));

    axios.get('http://127.0.0.1:8000/alerts')
      .then(res => {
        if (res.data.status === 'success') setAlerts(res.data.alerts || []);
      })
      .catch(err => console.error(err));
  }, []);

  // Poll for alert confirmation status
  useEffect(() => {
    if (!currentAlertId) return;

    const pollInterval = setInterval(async () => {
      try {
        const response = await axios.get(`http://127.0.0.1:8000/alerts/${currentAlertId}/status`);
        if (response.data.status === 'success' && response.data.alert_status === 'confirmed') {
          setArrivalMessage(response.data.confirmation_message || 'Help is on the way and will reach soon.');
          clearInterval(pollInterval);
        }
      } catch (err) {
        console.error('Error polling alert status', err);
      }
    }, 2000); // poll every 2 seconds

    return () => clearInterval(pollInterval);
  }, [currentAlertId]);

  const sendSOS = async () => {
    setSosStatus('Sending SOS...');
    setArrivalMessage('');
    try {
      const response = await axios.post('http://127.0.0.1:8000/sos', {
        lat: userLocation.lat,
        lon: userLocation.lon,
        message: 'I NEED HELP!'
      });

      if (response.data.status === 'success') {
        const alertId = response.data.id;
        setCurrentAlertId(alertId); // Start polling for this alert
        setSosStatus('🚨 SOS sent successfully! Waiting for responders...');
        console.log(`📍 Alert ID: ${alertId}`);

        // Refresh alert history immediately
        axios.get('http://127.0.0.1:8000/alerts')
          .then(res => {
            if (res.data.status === 'success') setAlerts(res.data.alerts || []);
          })
          .catch(err => console.error(err));
      } else {
        setSosStatus(`SOS failed: ${response.data.message || 'Unknown error'}`);
      }
    } catch (err) {
      setSosStatus(`SOS request error: ${err.message}`);
      console.error(err);
    }
  };

  // Auto-confirm alert after 5 seconds (simulating responder confirming)
  useEffect(() => {
    if (!currentAlertId) return;

    const autoConfirmTimer = setTimeout(async () => {
      try {
        console.log('🚑 Auto-confirming alert after 5 seconds...');
        const response = await axios.get(`http://127.0.0.1:8000/alerts/${currentAlertId}/confirm-demo`);
        if (response.data.status === 'success') {
          console.log('✅ Alert auto-confirmed by system');
        }
      } catch (err) {
        console.error('Error auto-confirming alert:', err);
      }
    }, 5000); // Auto-confirm after 5 seconds

    return () => clearTimeout(autoConfirmTimer);
  }, [currentAlertId]);

  return (
    <div className="App" style={{ padding: '20px', color: '#fff', minHeight: '100vh', backgroundColor: '#f7f8fb' }}>
      <header style={{ textAlign: 'center', marginBottom: '15px', backgroundColor: '#1c2433', borderRadius: '12px', padding: '20px' }}>
        <h1 style={{ color: '#ffdf7f', fontWeight: '900', fontSize: '2.7rem', margin: 0 }}>🚨 Emergency Help Locator</h1>
        <p style={{ color: '#ffffffcc', margin: '8px 0 0' }}>Find nearby resources and assistance</p>
      </header>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
        <button 
          onClick={sendSOS}
          style={{ padding: '15px 40px', fontSize: '1.2rem', backgroundColor: '#ff4b2b', color: 'white', border: 'none', borderRadius: '50px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(255, 75, 43, 0.4)' }}
        >
          I NEED HELP (SOS)
        </button>
      </div>
      {sosStatus && (
        <div style={{ textAlign: 'center', marginBottom: '10px', color: '#fff', backgroundColor: '#24262f', borderRadius: '8px', padding: '10px', fontWeight: 'bold' }}>
          {sosStatus}
        </div>
      )}
      {arrivalMessage && (
        <div style={{ textAlign: 'center', marginBottom: '20px', color: '#fff', backgroundColor: '#4CAF50', borderRadius: '8px', padding: '15px', fontWeight: 'bold', fontSize: '1.1rem', boxShadow: '0 4px 15px rgba(76, 175, 80, 0.4)' }}>
          🚑 {arrivalMessage}
        </div>
      )}

      <div style={{ border: '4px solid rgba(255,255,255,0.2)', borderRadius: '10px', overflow: 'hidden', backgroundColor: 'white' }}>
        <MapDisplay resources={resources} />
        {resources.length === 0 && (
          <div style={{ textAlign: 'center', padding: '8px', color: '#333', backgroundColor: '#fcfcfc' }}>
            Loading data... if there are no markers yet, your map is still ready.
          </div>
        )}
      </div>

      <div style={{ marginTop: '20px', color: 'white' }}>
        <h2 style={{ fontWeight: '800', marginBottom: '10px' }}>Recent SOS Alerts</h2>
        {alerts.length === 0 ? (
          <p>No alerts yet. Press SOS to generate one.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {alerts.map((alert, idx) => (
              <li key={idx} style={{ backgroundColor: 'rgba(255,255,255,0.15)', marginBottom: '10px', padding: '10px', borderRadius: '8px' }}>
                <strong>{alert.message}</strong><br />
                Location: {alert.lat?.toFixed(4)}, {alert.lon?.toFixed(4)}<br />
                Time: {new Date(alert.timestamp).toLocaleString()}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;