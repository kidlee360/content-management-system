"use client";

import axios from 'axios';
import supabase from './supabaseClient';

// Axios for admin calls: adds the signed-in user's access token to each request.
const api = axios.create();

api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

export default api;
