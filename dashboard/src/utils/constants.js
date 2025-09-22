// API Endpoints
export const API_ENDPOINTS = {
  SUMMARY: '/api/summary',
  METRICS_MONTHLY: '/api/metrics/monthly',
  METRICS_REGIONAL: '/api/metrics/regional',
  CLINICS: '/api/clinics',
  ANALYTICS_CONVERSION_TREND: '/api/analytics/conversion-trend',
  ANALYTICS_COHORT: '/api/analytics/cohort',
  ANALYTICS_CHURN: '/api/analytics/churn',
  ANALYTICS_PREDICTIVE: '/api/analytics/predictive'
};

// Status configurations
export const STATUS_CONFIG = {
  TRIAL: {
    not_started: { color: 'bg-gray-100 text-gray-800', label: 'Não Iniciado' },
    active: { color: 'bg-blue-100 text-blue-800', label: 'Ativo' },
    completed: { color: 'bg-green-100 text-green-800', label: 'Concluído' }
  },
  SUBSCRIPTION: {
    none: { color: 'bg-gray-100 text-gray-800', label: 'Sem Assinatura' },
    active: { color: 'bg-green-100 text-green-800', label: 'Ativa' },
    cancelled: { color: 'bg-red-100 text-red-800', label: 'Cancelada' }
  }
};

// Time ranges
export const TIME_RANGES = {
  '3months': 'Últimos 3 meses',
  '6months': 'Últimos 6 meses',
  '1year': 'Último ano'
};

// Chart colors
export const CHART_COLORS = {
  PRIMARY: '#0ea5e9',
  SUCCESS: '#22c55e',
  WARNING: '#f59e0b',
  DANGER: '#ef4444',
  PURPLE: '#8b5cf6'
};

// Activity breakdown mock data
export const ACTIVITY_BREAKDOWN = [
  { name: 'Patient Management', value: 45, color: CHART_COLORS.PRIMARY },
  { name: 'Scheduling', value: 30, color: CHART_COLORS.SUCCESS },
  { name: 'Finance', value: 15, color: CHART_COLORS.WARNING },
  { name: 'Others', value: 10, color: CHART_COLORS.DANGER }
];

// Conversion speed data
export const CONVERSION_SPEED_DATA = [
  { range: '0-7 dias', count: 120, percentage: 35 },
  { range: '8-30 dias', count: 150, percentage: 44 },
  { range: '31-60 dias', count: 50, percentage: 15 },
  { range: '60+ dias', count: 20, percentage: 6 }
];
