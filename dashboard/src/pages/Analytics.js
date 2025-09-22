import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useApi } from '../hooks/useApi';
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
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Download, RefreshCw } from 'lucide-react';
import { API_ENDPOINTS, ACTIVITY_BREAKDOWN, CONVERSION_SPEED_DATA, CHART_COLORS } from '../utils/constants';

const Analytics = () => {
  const { data } = useData();
  const [timeRange, setTimeRange] = useState('6months');
  
  const { 
    data: conversionTrendData, 
    loading: trendLoading, 
    error: trendError, 
    refetch: refetchTrend 
  } = useApi(API_ENDPOINTS.ANALYTICS_CONVERSION_TREND);

  const loading = trendLoading;
  const error = trendError;

  if (loading) {
    return <LoadingSpinner message="Carregando análises..." />;
  }

  if (error) {
    return (
      <ErrorBoundary 
        error={error} 
        message="Erro ao carregar análises" 
        onRetry={refetchTrend}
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
        onClick={refetchTrend}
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
        title="Análises"
        subtitle="Análise detalhada das métricas de aquisição de clínicas"
        actions={actions}
      />

      {/* Conversion Trend Chart */}
      <div className="card mb-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Tendência da Taxa de Conversão</h3>
        </div>
        
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={conversionTrendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip 
              formatter={(value, name) => [
                name === 'conversion_rate' ? `${(value * 100).toFixed(1)}%` : value,
                name === 'conversion_rate' ? 'Taxa de Conversão' : 'Registros'
              ]}
            />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="conversion_rate" 
                stroke={CHART_COLORS.PRIMARY} 
                strokeWidth={3}
                dot={{ fill: CHART_COLORS.PRIMARY, strokeWidth: 2, r: 4 }}
                name="Taxa de Conversão"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="registrations" 
                stroke={CHART_COLORS.SUCCESS} 
                strokeWidth={3}
                dot={{ fill: CHART_COLORS.SUCCESS, strokeWidth: 2, r: 4 }}
                name="Registros"
              />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Regional Performance and Activity Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Distribuição de Atividades</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={ACTIVITY_BREAKDOWN}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {ACTIVITY_BREAKDOWN.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [`${value}%`, 'Atividades']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Conversion Speed and Key Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Distribuição da Velocidade de Conversão</h3>
          <div className="space-y-4">
            {CONVERSION_SPEED_DATA.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">{item.range}</span>
                  <span className="text-sm text-gray-500">{item.count} clinics ({item.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${item.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Insights Principais</h3>
          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">
                    Melhoria na Taxa de Conversão
                  </p>
                  <p className="text-sm text-green-700 mt-1">
                    Setembro mostrou um aumento de 56% na taxa de conversão comparado a agosto.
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
                    Oportunidade Regional
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    A região Norte apresenta as menores taxas de conversão e pode precisar de estratégias direcionadas.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-blue-800">
                    Conversores Rápidos
                  </p>
                  <p className="text-sm text-blue-700 mt-1">
                    35% das clínicas convertem na primeira semana de teste.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
