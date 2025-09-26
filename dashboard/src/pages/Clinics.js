import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorBoundary from '../components/common/ErrorBoundary';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import DebugInfo from '../components/common/DebugInfo';
import ApiTest from '../components/common/ApiTest';
import { useDebounce } from '../hooks/useDebounce';
import { 
  Search, 
  Filter, 
  Download, 
  ChevronDown, 
  ChevronUp,
  Calendar,
  Building,
  Activity,
  CreditCard,
  Target,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  BarChart3,
  User
} from 'lucide-react';
import { 
  formatDate, 
  formatDateTime,
  formatNumber,
  formatBoolean,
  formatBusinessSegmentation,
  formatTrialStatus,
  formatSubscriptionStatus,
  formatConversionDays,
  formatConversionRateTier,
  formatActivityModule,
  formatActivityFeature
} from '../utils/formatters';

const Clinics = () => {
  const { data, loading, error, fetchData } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTrialStatus, setSelectedTrialStatus] = useState('all');
  const [selectedSubscriptionStatus, setSelectedSubscriptionStatus] = useState('all');
  const [selectedBusinessSegmentation, setSelectedBusinessSegmentation] = useState('all');
  const [selectedEligibility, setSelectedEligibility] = useState('all');
  const [sortField, setSortField] = useState('registration_date');
  const [sortDirection, setSortDirection] = useState('desc');

  // Debounce search term for better performance
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const clinics = data.clinics || [];

  // Debug logging
  console.log('Clinics page - Data:', data);
  console.log('Clinics page - Clinics:', clinics);
  console.log('Clinics page - Search term:', searchTerm);
  console.log('Clinics page - Debounced search term:', debouncedSearchTerm);

  const filteredAndSortedClinics = useMemo(() => {
    console.log('Filtering clinics with:', { 
      clinics, 
      debouncedSearchTerm, 
      selectedTrialStatus, 
      selectedSubscriptionStatus,
      selectedBusinessSegmentation,
      selectedEligibility
    });
    
    let filtered = clinics.filter(clinic => {
      const matchesSearch = clinic.clinic_id?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           clinic.city?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           clinic.state?.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           clinic.region?.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      
      const matchesTrialStatus = selectedTrialStatus === 'all' || clinic.trial_status === selectedTrialStatus;
      const matchesSubscriptionStatus = selectedSubscriptionStatus === 'all' || clinic.subscription_status === selectedSubscriptionStatus;
      const matchesBusinessSegmentation = selectedBusinessSegmentation === 'all' || clinic.business_segmentation === selectedBusinessSegmentation;
      const matchesEligibility = selectedEligibility === 'all' || 
        (selectedEligibility === 'eligible' && clinic.is_eligible_for_analysis) ||
        (selectedEligibility === 'not_eligible' && !clinic.is_eligible_for_analysis);

      return matchesSearch && matchesTrialStatus && matchesSubscriptionStatus && 
             matchesBusinessSegmentation && matchesEligibility;
    });

    // Sort the filtered results
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      // Handle null/undefined values
      if (aValue === null || aValue === undefined) aValue = '';
      if (bValue === null || bValue === undefined) bValue = '';
      
      // Convert to string for comparison
      aValue = String(aValue).toLowerCase();
      bValue = String(bValue).toLowerCase();
      
      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    console.log('Filtered clinics result:', filtered);
    return filtered;
  }, [clinics, debouncedSearchTerm, selectedTrialStatus, selectedSubscriptionStatus, 
      selectedBusinessSegmentation, selectedEligibility, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Carregando clínicas..." />;
  }

  if (error) {
    return (
      <ErrorBoundary
        error={error}
        message="Erro ao carregar clínicas"
        onRetry={fetchData}
      />
    );
  }

  return (
    <div className="p-6">
      <PageHeader
        title="Clínicas"
        subtitle="Visualização completa de todos os dados das clínicas"
      />

      {/* API Test - Only in development */}
      <ApiTest />

      {/* Debug Info - Only in development */}
      <DebugInfo
        data={{
          totalClinics: clinics.length,
          filteredClinics: filteredAndSortedClinics.length,
          searchTerm,
          debouncedSearchTerm,
          selectedTrialStatus,
          selectedSubscriptionStatus,
          selectedBusinessSegmentation,
          selectedEligibility,
          loading,
          error
        }}
        title="Debug - Clinics Data"
      />

      {/* Filters and Search */}
      <div className="card mb-6">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Buscar por ID, cidade, estado ou região..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button className="btn-secondary flex items-center">
                <Filter className="w-4 h-4 mr-2" />
                Mais Filtros
              </button>

              <button className="btn-primary flex items-center">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </button>
            </div>
          </div>

          {/* Filter Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <select
              value={selectedTrialStatus}
              onChange={(e) => setSelectedTrialStatus(e.target.value)}
              className="select-field"
            >
              <option value="all">Todos os Status de Teste</option>
              <option value="not_started">Não Iniciado</option>
              <option value="active">Ativo</option>
              <option value="completed">Concluído</option>
              <option value="cancelled">Cancelado</option>
            </select>

            <select
              value={selectedSubscriptionStatus}
              onChange={(e) => setSelectedSubscriptionStatus(e.target.value)}
              className="select-field"
            >
              <option value="all">Todos os Status de Assinatura</option>
              <option value="none">Nenhuma</option>
              <option value="active">Ativa</option>
              <option value="canceled">Cancelada</option>
              <option value="past_due">Em Atraso</option>
              <option value="incomplete">Incompleta</option>
            </select>

            <select
              value={selectedBusinessSegmentation}
              onChange={(e) => setSelectedBusinessSegmentation(e.target.value)}
              className="select-field"
            >
              <option value="all">Todas as Segmentações</option>
              <option value="independente">Independente</option>
              <option value="rede">Rede</option>
            </select>

            <select
              value={selectedEligibility}
              onChange={(e) => setSelectedEligibility(e.target.value)}
              className="select-field"
            >
              <option value="all">Todas as Elegibilidades</option>
              <option value="eligible">Elegível para Análise</option>
              <option value="not_eligible">Não Elegível</option>
            </select>
          </div>
        </div>
      </div>

      {/* Clinics Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {/* Identificação */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('clinic_id')}>
                  <div className="flex items-center">
                    <User className="w-4 h-4 mr-1" />
                    ID da Clínica
                    {sortField === 'clinic_id' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Datas */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('registration_date')}>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Registro
                    {sortField === 'registration_date' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('trial_start_date')}>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    Início Teste
                    {sortField === 'trial_start_date' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('trial_end_date')}>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    Fim Teste
                    {sortField === 'trial_end_date' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('accreditation_date')}>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Credenciamento
                    {sortField === 'accreditation_date' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Segmentação */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('business_segmentation')}>
                  <div className="flex items-center">
                    <Building className="w-4 h-4 mr-1" />
                    Segmentação
                    {sortField === 'business_segmentation' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('is_chain_clinic')}>
                  <div className="flex items-center">
                    <Building className="w-4 h-4 mr-1" />
                    É Rede
                    {sortField === 'is_chain_clinic' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Localização */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('city')}>
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    Cidade
                    {sortField === 'city' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('state')}>
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    Estado
                    {sortField === 'state' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('region')}>
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    Região
                    {sortField === 'region' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Teste */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('trial_duration_days')}>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    Duração (dias)
                    {sortField === 'trial_duration_days' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('trial_status')}>
                  <div className="flex items-center">
                    <Target className="w-4 h-4 mr-1" />
                    Status Teste
                    {sortField === 'trial_status' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('is_trial_completed')}>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Teste Concluído
                    {sortField === 'is_trial_completed' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Assinatura */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('has_subscription')}>
                  <div className="flex items-center">
                    <CreditCard className="w-4 h-4 mr-1" />
                    Tem Assinatura
                    {sortField === 'has_subscription' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('first_subscription_date')}>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Primeira Assinatura
                    {sortField === 'first_subscription_date' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('subscription_status')}>
                  <div className="flex items-center">
                    <CreditCard className="w-4 h-4 mr-1" />
                    Status Assinatura
                    {sortField === 'subscription_status' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('total_subscriptions')}>
                  <div className="flex items-center">
                    <CreditCard className="w-4 h-4 mr-1" />
                    Total Assinaturas
                    {sortField === 'total_subscriptions' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('subscription_cancellation_date')}>
                  <div className="flex items-center">
                    <XCircle className="w-4 h-4 mr-1" />
                    Cancelamento
                    {sortField === 'subscription_cancellation_date' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Atividades */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('total_activities')}>
                  <div className="flex items-center">
                    <Activity className="w-4 h-4 mr-1" />
                    Total Atividades
                    {sortField === 'total_activities' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('valid_activities')}>
                  <div className="flex items-center">
                    <Activity className="w-4 h-4 mr-1" />
                    Atividades Válidas
                    {sortField === 'valid_activities' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('activity_days')}>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Dias Atividade
                    {sortField === 'activity_days' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('most_used_module')}>
                  <div className="flex items-center">
                    <BarChart3 className="w-4 h-4 mr-1" />
                    Módulo Mais Usado
                    {sortField === 'most_used_module' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('most_used_feature')}>
                  <div className="flex items-center">
                    <BarChart3 className="w-4 h-4 mr-1" />
                    Funcionalidade Mais Usada
                    {sortField === 'most_used_feature' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('last_activity_date')}>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    Última Atividade
                    {sortField === 'last_activity_date' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Conversão */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('converted_to_subscription')}>
                  <div className="flex items-center">
                    <Target className="w-4 h-4 mr-1" />
                    Convertido
                    {sortField === 'converted_to_subscription' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('conversion_days')}>
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    Dias Conversão
                    {sortField === 'conversion_days' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('conversion_rate_tier')}>
                  <div className="flex items-center">
                    <BarChart3 className="w-4 h-4 mr-1" />
                    Tier Conversão
                    {sortField === 'conversion_rate_tier' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Status */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('is_eligible_for_analysis')}>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Elegível
                    {sortField === 'is_eligible_for_analysis' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('is_active_clinic')}>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Clínica Ativa
                    {sortField === 'is_active_clinic' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                {/* Sistema */}
                <th className="table-header cursor-pointer" onClick={() => handleSort('created_at')}>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Criado em
                    {sortField === 'created_at' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
                
                <th className="table-header cursor-pointer" onClick={() => handleSort('updated_at')}>
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Atualizado em
                    {sortField === 'updated_at' && (
                      sortDirection === 'asc' ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />
                    )}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAndSortedClinics.map((clinic) => (
                <tr key={clinic.clinic_id} className="hover:bg-gray-50">
                  {/* Identificação */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{clinic.clinic_id}</div>
                      <div className="text-sm text-gray-500">
                        {clinic.is_chain_clinic ? 'Rede' : 'Independente'}
                      </div>
                    </div>
                  </td>
                  
                  {/* Datas */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(clinic.registration_date)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(clinic.trial_start_date)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(clinic.trial_end_date)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(clinic.accreditation_date)}
                  </td>
                  
                  {/* Segmentação */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatBusinessSegmentation(clinic.business_segmentation)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatBoolean(clinic.is_chain_clinic)}
                  </td>
                  
                  {/* Localização */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {clinic.city || '-'}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {clinic.state || '-'}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {clinic.region || '-'}
                  </td>
                  
                  {/* Teste */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatNumber(clinic.trial_duration_days, ' dias')}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={clinic.trial_status} type="trial" />
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatBoolean(clinic.is_trial_completed)}
                  </td>
                  
                  {/* Assinatura */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatBoolean(clinic.has_subscription)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(clinic.first_subscription_date)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={clinic.subscription_status} type="subscription" />
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatNumber(clinic.total_subscriptions)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(clinic.subscription_cancellation_date)}
                  </td>
                  
                  {/* Atividades */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatNumber(clinic.total_activities)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatNumber(clinic.valid_activities)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatNumber(clinic.activity_days)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatActivityModule(clinic.most_used_module)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatActivityFeature(clinic.most_used_feature)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDateTime(clinic.last_activity_date)}
                  </td>
                  
                  {/* Conversão */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatBoolean(clinic.converted_to_subscription)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatConversionDays(clinic.conversion_days)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatConversionRateTier(clinic.conversion_rate_tier)}
                  </td>
                  
                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {clinic.is_eligible_for_analysis ? (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                      <span className="ml-2 text-sm">
                        {formatBoolean(clinic.is_eligible_for_analysis)}
                      </span>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatBoolean(clinic.is_active_clinic)}
                  </td>
                  
                  {/* Sistema */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDateTime(clinic.created_at)}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDateTime(clinic.updated_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAndSortedClinics.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">Nenhuma clínica encontrada com os critérios selecionados.</p>
          </div>
        )}

        {/* Summary */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>
              Mostrando {filteredAndSortedClinics.length} de {clinics.length} clínicas
            </span>
            <span>
              {filteredAndSortedClinics.length > 0 && (
                <>
                  {filteredAndSortedClinics.filter(c => c.is_eligible_for_analysis).length} elegíveis para análise
                </>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Clinics;