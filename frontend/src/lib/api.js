import axios from 'axios';

const BACKEND_URL =
  process.env.REACT_APP_API_URL ||
  'https://gopus-world.onrender.com';

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;

export { BACKEND_URL };