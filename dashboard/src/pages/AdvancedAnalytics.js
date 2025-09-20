import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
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
  Cell,
  ScatterChart,
  Scatter
} from 'recharts';
import { Calendar, Download, RefreshCw, TrendingUp, Users, Target, Zap } from 'lucide-react';

const AdvancedAnalytics = () => {
  const { data } = useData();
  const [selectedMetric, setSelectedMetric] = useState('conversion_rate');
  const [timeRange, setTimeRange] = useState('6months');
  const [cohortData, setCohortData] = useState([]);
  const [churnData, setChurnData] = useState([]);
  const [predictiveData, setPredictiveData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAdvancedAnalytics();
  }, []);

  const fetchAdvancedAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      const [cohortResponse, churnResponse, predictiveResponse] = await Promise.all([
        fetch('http://localhost:8000/api/analytics/cohort'),
        fetch('http://localhost:8000/api/analytics/churn'),
        fetch('http://localhost:8000/api/analytics/predictive')
      ]);

      if (cohortResponse.ok) {
        const cohort = await cohortResponse.json();
        setCohortData(cohort);
      }

      if (churnResponse.ok) {
        const churn = await churnResponse.json();
        setChurnData(churn);
      }

      if (predictiveResponse.ok) {
        const predictive = await predictiveResponse.json();
        setPredictiveData(predictive);
      }

    } catch (err) {
      setError(err.message);
      console.error('Error fetching advanced analytics:', err);
    } finally {
      setLoading(false);
    }
  };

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
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando análises avançadas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-12 h-12 text-red-500 mx-auto mb-4">⚠️</div>
          <p className="text-red-600 mb-4">Erro ao carregar análises: {error}</p>
          <button 
            onClick={fetchAdvancedAnalytics}
            className="btn-primary"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Análises Avançadas</h1>
            <p className="text-gray-600 mt-2">Análise profunda de comportamento, coorte e métricas preditivas</p>
          </div>
          
          <div className="flex gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="3months">Últimos 3 meses</option>
              <option value="6months">Últimos 6 meses</option>
              <option value="1year">Último ano</option>
            </select>
            
            <button 
              onClick={fetchAdvancedAnalytics}
              className="btn-secondary flex items-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </button>
            
            <button className="btn-primary flex items-center">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </button>
          </div>
        </div>
      </div>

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
              <Bar dataKey="week_0" fill="#0ea5e9" name="Semana 0" />
              <Bar dataKey="week_1" fill="#22c55e" name="Semana 1" />
              <Bar dataKey="week_2" fill="#f59e0b" name="Semana 2" />
              <Bar dataKey="week_3" fill="#ef4444" name="Semana 3" />
              <Bar dataKey="week_4" fill="#8b5cf6" name="Semana 4" />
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
              <Bar dataKey="percentage" fill="#0ea5e9" />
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
                stroke="#ef4444" 
                strokeWidth={2}
                name="Taxa de Churn"
              />
              <Line 
                type="monotone" 
                dataKey="retention_rate" 
                stroke="#22c55e" 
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