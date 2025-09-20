import React from 'react';
import { useData } from '../context/DataContext';
import MetricCard from '../components/MetricCard';
import { 
  Users, 
  TrendingUp, 
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Dashboard = () => {
  const { data, loading, error } = useData();

  console.log('Dashboard render:', { data, loading, error });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <XCircle className="w-12 h-12 text-red-500 mx-auto" />
          <p className="mt-4 text-red-600">Erro ao carregar dados: {error}</p>
        </div>
      </div>
    );
  }

  const { summary, metrics } = data;

  const conversionRate = summary.estatisticas_assinatura.taxa_conversao;
  const conversionRatePercent = (conversionRate * 100).toFixed(1);

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard de Aquisição de Clínicas</h1>
        <p className="text-gray-600 mt-2">Monitore registros, períodos de teste e conversões de clínicas</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Total de Clínicas"
          value={summary.total_clinicas.toLocaleString()}
          subtitle={`${summary.elegiveis_para_analise} elegíveis para análise`}
          icon={Users}
        />
        
        <MetricCard
          title="Testes Ativos"
          value={summary.estatisticas_teste.ativos}
          subtitle={`${summary.estatisticas_teste.concluidos} concluídos`}
          icon={Clock}
        />
        
        <MetricCard
          title="Conversões"
          value={summary.estatisticas_assinatura.tem_assinatura}
          subtitle={`${conversionRatePercent}% taxa de conversão`}
          icon={CheckCircle}
        />
        
        <MetricCard
          title="Assinaturas Ativas"
          value={summary.estatisticas_assinatura.assinaturas_ativas}
          subtitle="Pagando atualmente"
          icon={TrendingUp}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Monthly Acquisition Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Aquisição Mensal</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={metrics.monthly_acquisition}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="registrations" 
                stroke="#0ea5e9" 
                strokeWidth={2}
                name="Registros"
              />
              <Line 
                type="monotone" 
                dataKey="conversions" 
                stroke="#22c55e" 
                strokeWidth={2}
                name="Conversões"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* Trial Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status dos Testes</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Não Iniciado</span>
              </div>
              <span className="font-semibold">{summary.estatisticas_teste.nao_iniciados}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Ativo</span>
              </div>
              <span className="font-semibold">{summary.estatisticas_teste.ativos}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="text-sm text-gray-600">Concluído</span>
              </div>
              <span className="font-semibold">{summary.estatisticas_teste.concluidos}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo de Atividades</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Clínicas com Atividade</span>
              <span className="font-semibold">{summary.estatisticas_atividade.clinicas_com_atividade}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Média de Atividades/Clínica</span>
              <span className="font-semibold">{summary.estatisticas_atividade.media_atividades_por_clinica.toFixed(1)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Média de Atividades Válidas</span>
              <span className="font-semibold">{summary.estatisticas_atividade.media_atividades_validas_por_clinica.toFixed(1)}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
          <div className="space-y-3">
            <button className="w-full btn-primary text-sm">
              Exportar Dados
            </button>
            <button className="w-full btn-secondary text-sm">
              Gerar Relatório
            </button>
            <button className="w-full btn-secondary text-sm">
              Ver Detalhes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
