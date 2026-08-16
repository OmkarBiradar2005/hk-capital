import api from './api';

let cached = null;

export const getSettings = async (force = false) => {
  if (cached && !force) return cached;
  const { data } = await api.get('/settings');
  cached = data.data?.settings || {};
  return cached;
};

export const updateSettings = async (payload) => {
  const { data } = await api.put('/settings', payload);
  cached = data.data?.settings || cached;
  return cached;
};

export default { getSettings, updateSettings };
