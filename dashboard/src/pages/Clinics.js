import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorBoundary from '../components/common/ErrorBoundary';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useDebounce } from '../hooks/useDebounce';
import { Search, Filter, Download, Eye } from 'lucide-react';
import { formatDate, formatConversionDays } from '../utils/formatters';

const Clinics = () => {
  const { data, loading, error, fetchData } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  console.log({data});
  console.log({searchTerm});
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Debounce search term for better performance
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const clinics = data.clinics || [];

  const filteredClinics = useMemo(() => {
    return clinics.filter(clinic => {
      const matchesSearch = (clinic.clinic_id && String(clinic.clinic_id).toLowerCase().includes(debouncedSearchTerm.toLowerCase())) ||
                           (clinic.city && String(clinic.city).toLowerCase().includes(debouncedSearchTerm.toLowerCase()));
      const matchesStatus = selectedStatus === 'all' || clinic.trial_status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [clinics, debouncedSearchTerm, selectedStatus]);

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
        subtitle="Gerencie e monitore dados das clínicas"
      />

      {/* Filters and Search */}
      <div className="card mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar clínicas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="select-field"
            >
              <option value="all">Todos os Status</option>
              <option value="not_started">Não Iniciado</option>
              <option value="active">Ativo</option>
              <option value="completed">Concluído</option>
            </select>
            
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
      </div>

      {/* Clinics Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="table-header">Clínica</th>
                <th className="table-header">Localização</th>
                <th className="table-header">Registro</th>
                <th className="table-header">Status do Teste</th>
                <th className="table-header">Assinatura</th>
                <th className="table-header">Atividades</th>
                <th className="table-header">Conversão</th>
                <th className="table-header">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredClinics.map((clinic) => (
                <tr key={clinic.clinic_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{clinic.clinic_id}</div>
                      <div className="text-sm text-gray-500">ID: {clinic.clinic_id}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{clinic.city}, {clinic.state}</div>
                    <div className="text-sm text-gray-500">{clinic.region}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(clinic.registration_date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={clinic.trial_status} type="trial" />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={clinic.subscription_status} type="subscription" />
                  </td>
                  <td className="table-cell">
                    {clinic.total_activities}
                  </td>
                  <td className="table-cell">
                    {formatConversionDays(clinic.conversion_days)}
                  </td>
                  <td className="table-cell font-medium">
                    <button className="text-blue-600 hover:text-blue-900 flex items-center">
                      <Eye className="w-4 h-4 mr-1" />
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredClinics.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500">Nenhuma clínica encontrada com os critérios selecionados.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Clinics;
