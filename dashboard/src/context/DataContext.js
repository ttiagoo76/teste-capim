import React, { createContext, useContext, useState } from 'react';
import { useMultipleApi } from '../hooks/useApi';
import { API_ENDPOINTS } from '../utils/constants';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [filters, setFilters] = useState({
    dateRange: 'all',
    region: 'all',
    trialStatus: 'all',
    subscriptionStatus: 'all'
  });

  const endpoints = [
    { key: 'summary', endpoint: API_ENDPOINTS.SUMMARY },
    { key: 'metrics', endpoint: API_ENDPOINTS.METRICS_MONTHLY },
    { key: 'regional', endpoint: API_ENDPOINTS.METRICS_REGIONAL },
    { key: 'clinics', endpoint: `${API_ENDPOINTS.CLINICS}?limit=100` }
  ];

  const { data: apiData, loading, error, refetch } = useMultipleApi(endpoints);

  const data = {
    summary: apiData.summary || null,
    clinics: apiData.clinics?.clinics || [],
    metrics: {
      monthly_acquisition: apiData.metrics || [],
      regional_breakdown: apiData.regional || []
    },
    loading,
    error
  };

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const value = {
    data,
    filters,
    updateFilters,
    fetchData: refetch
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
