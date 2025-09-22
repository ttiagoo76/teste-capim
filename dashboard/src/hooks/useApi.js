import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { config } from '../config/environment';

const API_BASE_URL = config.API_BASE_URL;

export const useApi = (endpoint, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!endpoint) return;

    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`${API_BASE_URL}${endpoint}`, options);
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [endpoint, options]);

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchData();
    }
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export const useMultipleApi = (endpoints) => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const promises = endpoints.map(({ key, endpoint, options = {} }) =>
        axios.get(`${API_BASE_URL}${endpoint}`, options).then(res => ({ key, data: res.data }))
      );
      
      const results = await Promise.all(promises);
      const dataMap = results.reduce((acc, { key, data }) => {
        acc[key] = data;
        return acc;
      }, {});
      
      setData(dataMap);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [endpoints]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { data, loading, error, refetch: fetchAll };
};
