import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [data, setData] = useState({
    summary: null,
    clinics: [],
    metrics: null,
    loading: true,
    error: null
  });

  const [filters, setFilters] = useState({
    dateRange: 'all',
    region: 'all',
    trialStatus: 'all',
    subscriptionStatus: 'all'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setData(prev => ({ ...prev, loading: true, error: null }));
      
      console.log('Fetching data from API...');
      
      // Fetch data from the actual API
      const [summaryResponse, metricsResponse, regionalResponse, clinicsResponse] = await Promise.all([
        axios.get('http://localhost:8000/api/summary'),
        axios.get('http://localhost:8000/api/metrics/monthly'),
        axios.get('http://localhost:8000/api/metrics/regional'),
        axios.get('http://localhost:8000/api/clinics?limit=100')
      ]);

      console.log('API responses:', {
        summary: summaryResponse.data,
        metrics: metricsResponse.data,
        regional: regionalResponse.data,
        clinics: clinicsResponse.data
      });

      setData({
        summary: summaryResponse.data,
        clinics: clinicsResponse.data.clinics || [],
        metrics: {
          monthly_acquisition: metricsResponse.data || [],
          regional_breakdown: regionalResponse.data || []
        },
        loading: false,
        error: null
      });
    } catch (error) {
      console.error('Error fetching data:', error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: error.response?.data?.detail || error.message || 'Erro ao carregar dados'
      }));
    }
  };

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const value = {
    data,
    filters,
    updateFilters,
    fetchData
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
