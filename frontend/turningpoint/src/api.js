import axios from 'axios';

// A single API address keeps authentication and recommendations on the same server.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001' });

export default api;
