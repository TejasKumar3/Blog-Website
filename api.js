import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost/blog-backend/api', // adjust if needed
});

export default API;
