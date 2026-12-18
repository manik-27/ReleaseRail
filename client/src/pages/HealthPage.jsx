import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const HealthPage = () => {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_BASE_URL}/health`)
      .then((res) => setHealth(res.data))
      .catch((err) => console.error('Health check failed:', err));
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>ReleaseRail Client</h1>
      {health ? (
        <div>
          <p>Status: {health.status}</p>
          <p>Timestamp: {health.timestamp}</p>
        </div>
      ) : (
        <p>Checking health...</p>
      )}
    </div>
  );
};

export default HealthPage;