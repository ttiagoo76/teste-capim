import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useMultipleApi } from '../hooks/useApi';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorBoundary from '../components/common/ErrorBoundary';
import PageHeader from '../components/common/PageHeader';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { Download, RefreshCw, TrendingUp, Users, Target, Zap } from 'lucide-react';
import { API_ENDPOINTS, CHART_COLORS } from '../utils/constants';

const AdvancedAnalytics = () => {
  const { data } = useData();
  const [selectedMetric, setSelectedMetric] = useState('conversion_rate');
  const [timeRange, setTimeRange] = useState('6months');

  const endpoints = [
    { key: 'cohort', endpoint: API_ENDPOINTS.ANALYTICS_COHORT },
    { key: 'churn', endpoint: API_ENDPOINTS.ANALYTICS_CHURN },
    { key: 'predictive', endpoint: API_ENDPOINTS.ANALYTICS_PREDICTIVE }
  ];

  const { data: analyticsData, loading, error, refetch } = useMultipleApi(endpoints);

  // Mock data for demonstration
  const cohortAnalysisData = [
    { cohort: '2023-08', week_0: 100, week_1: 85, week_2: 70, week_3: 60, week_4: 55 },
    { cohort: '2023-09', week_0: 120, week_1: 95, week_2: 80, week_3: 70, week_4: 65 },
    { cohort: '2023-10', week_0: 90, week_1: 75, week_2: 65, week_3: 55, week_4: 50 }
  ];

  const churnAnalysisData = [
    { month: '2023-08', churn_rate: 0.15, retention_rate: 0.85 },
    { month: '2023-09', churn_rate: 0.12, retention_rate: 0.88 },
    { month: '2023-10', churn_rate: 0.18, retention_rate: 0.82 }
  ];

  const predictiveMetricsData = [
    { feature: 'Atividades no Primeiro Dia', importance: 0.85, correlation: 0.72 },
    { feature: 'Módulos Utilizados', importance: 0.78, correlation: 0.68 },
    { feature: 'Tempo de Sessão', importance: 0.65, correlation: 0.55 },
    { feature: 'Frequência de Uso', importance: 0.58, correlation: 0.48 }
  ];

  const conversionFunnelData = [
    { stage: 'Registros', count: 1000, percentage: 100 },
    { stage: 'Teste Iniciado', count: 850, percentage: 85 },
    { stage: 'Atividade Realizada', count: 720, percentage: 72 },
    { stage: 'Credenciamento', count: 450, percentage: 45 },
    { stage: 'Conversão', count: 180, percentage: 18 }
  ];

  if (loading) {
    return <LoadingSpinner message="Carregando análises avançadas..." />;
  }

  if (error) {
    return (
      <ErrorBoundary 
        error={error} 
        message="Erro ao carregar análises" 
        onRetry={refetch}
      />
    );
  }

  const actions = (
    <>
      <select
        value={timeRange}
        onChange={(e) => setTimeRange(e.target.value)}
        className="select-field"
      >
        <option value="3months">Últimos 3 meses</option>
        <option value="6months">Últimos 6 meses</option>
        <option value="1year">Último ano</option>
      </select>
      
      <button 
        onClick={refetch}
        className="btn-secondary flex items-center"
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Atualizar
      </button>
      
      <button className="btn-primary flex items-center">
        <Download className="w-4 h-4 mr-2" />
        Exportar
      </button>
    </>
  );

  return (
    <div className="p-6">
      <PageHeader
        title="Análises Avançadas"
        subtitle="Análise profunda de comportamento, coorte e métricas preditivas"
        actions={actions}
      />

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Taxa de Retenção</p>
              <p className="text-2xl font-bold text-gray-900">85.2%</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Cohort Ativo</p>
              <p className="text-2xl font-bold text-gray-900">1,247</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Target className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Precisão do Modelo</p>
              <p className="text-2xl font-bold text-gray-900">87.3%</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Zap className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Score Médio</p>
              <p className="text-2xl font-bold text-gray-900">7.8</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cohort Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Análise de Coorte</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={cohortAnalysisData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="cohort" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="week_0" fill={CHART_COLORS.PRIMARY} name="Semana 0" />
              <Bar dataKey="week_1" fill={CHART_COLORS.SUCCESS} name="Semana 1" />
              <Bar dataKey="week_2" fill={CHART_COLORS.WARNING} name="Semana 2" />
              <Bar dataKey="week_3" fill={CHART_COLORS.DANGER} name="Semana 3" />
              <Bar dataKey="week_4" fill={CHART_COLORS.PURPLE} name="Semana 4" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Funil de Conversão</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={conversionFunnelData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 100]} />
              <YAxis dataKey="stage" type="category" width={120} />
              <Tooltip formatter={(value) => [`${value}%`, 'Percentual']} />
              <Bar dataKey="percentage" fill={CHART_COLORS.PRIMARY} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Churn Analysis and Predictive Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Análise de Churn</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={churnAnalysisData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="churn_rate" 
                stroke={CHART_COLORS.DANGER} 
                strokeWidth={2}
                name="Taxa de Churn"
              />
              <Line 
                type="monotone" 
                dataKey="retention_rate" 
                stroke={CHART_COLORS.SUCCESS} 
                strokeWidth={2}
                name="Taxa de Retenção"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Métricas Preditivas</h3>
          <div className="space-y-4">
            {predictiveMetricsData.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">{metric.feature}</p>
                  <p className="text-xs text-gray-500">Correlação: {(metric.correlation * 100).toFixed(1)}%</p>
                </div>
                <div className="text-right">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${metric.importance * 100}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{(metric.importance * 100).toFixed(0)}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Insights */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Insights Avançados</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-blue-800">
                  Padrão de Atividade Crítico
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  Clínicas que realizam mais de 5 atividades no primeiro dia têm 3x mais chances de converter.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">
                  Momento de Intervenção
                </p>
                <p className="text-sm text-green-700 mt-1">
                  O dia 3 do teste é o momento ideal para intervenção proativa com clínicas em risco.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-yellow-800">
                  Segmentação Eficaz
                </p>
                <p className="text-sm text-yellow-700 mt-1">
                  Clínicas da região Sul apresentam 40% maior taxa de conversão que a média nacional.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-purple-800">
                  Modelo Preditivo
                </p>
                <p className="text-sm text-purple-700 mt-1">
                  Nosso modelo atual tem 87% de precisão na previsão de conversão com base em atividade.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedAnalytics;