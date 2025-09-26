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

  // Debug logging
  console.log('DataContext - API Data:', apiData);
  console.log('DataContext - Loading:', loading);
  console.log('DataContext - Error:', error);

  // Map API data to frontend format
  const mapClinicData = (clinic) => {
    console.log('Mapping clinic data:', clinic);
    return {
      // Identificação
      clinic_id: clinic.id_clinica,
      registration_date: clinic.data_registro,
      created_at: clinic.data_criacao,
      updated_at: clinic.data_atualizacao,
      
      // Período de teste
      trial_start_date: clinic.data_inicio_teste,
      trial_end_date: clinic.data_fim_teste,
      trial_duration_days: clinic.duracao_teste_dias,
      trial_status: clinic.status_teste,
      is_trial_completed: clinic.teste_concluido,
      
      // Credenciamento
      accreditation_date: clinic.data_credenciamento,
      
      // Segmentação
      business_segmentation: clinic.segmentacao_negocio,
      is_chain_clinic: clinic.e_clinica_rede,
      city: clinic.cidade,
      state: clinic.estado,
      region: clinic.regiao,
      
      // Assinatura
      has_subscription: clinic.tem_assinatura,
      first_subscription_date: clinic.data_primeira_assinatura,
      current_subscription_id: clinic.id_assinatura_atual,
      subscription_status: clinic.status_assinatura,
      total_subscriptions: clinic.total_assinaturas,
      subscription_cancellation_date: clinic.data_cancelamento_assinatura,
      
      // Atividades
      total_activities: clinic.total_atividades,
      valid_activities: clinic.atividades_validas,
      activity_days: clinic.dias_atividade,
      most_used_module: clinic.modulo_mais_usado,
      most_used_feature: clinic.funcionalidade_mais_usada,
      last_activity_date: clinic.data_ultima_atividade,
      
      // Conversão
      converted_to_subscription: clinic.convertido_para_assinatura,
      conversion_days: clinic.dias_conversao,
      conversion_rate_tier: clinic.tier_taxa_conversao,
      
      // Status
      is_eligible_for_analysis: clinic.elegivel_para_analise,
      is_active_clinic: clinic.clinica_ativa
    };
  };

  const data = {
    summary: apiData.summary || null,
    clinics: apiData.clinics?.clinics?.map(mapClinicData) || [],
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
