// Date formatting
export const formatDate = (date, locale = 'pt-BR') => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString(locale);
};

// Number formatting
export const formatNumber = (number, options = {}) => {
  if (number === null || number === undefined) return '-';
  return number.toLocaleString('pt-BR', options);
};

// Percentage formatting
export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined) return '-';
  return `${(value * 100).toFixed(decimals)}%`;
};

// Currency formatting
export const formatCurrency = (value, currency = 'BRL') => {
  if (value === null || value === undefined) return '-';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency
  }).format(value);
};

// Conversion days formatting
export const formatConversionDays = (days) => {
  if (!days) return '-';
  return `${days} dias`;
};

// File size formatting
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// DateTime formatting
export const formatDateTime = (date, locale = 'pt-BR') => {
  if (!date) return '-';
  return new Date(date).toLocaleString(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Boolean formatting
export const formatBoolean = (value) => {
  if (value === null || value === undefined) return '-';
  return value ? 'Sim' : 'Não';
};

// Business segmentation formatting
export const formatBusinessSegmentation = (segmentation) => {
  if (!segmentation) return '-';
  return segmentation.charAt(0).toUpperCase() + segmentation.slice(1);
};

// Trial status formatting
export const formatTrialStatus = (status) => {
  const statusMap = {
    'not_started': 'Não Iniciado',
    'active': 'Ativo',
    'completed': 'Concluído',
    'cancelled': 'Cancelado'
  };
  return statusMap[status] || status || '-';
};

// Subscription status formatting
export const formatSubscriptionStatus = (status) => {
  const statusMap = {
    'none': 'Nenhuma',
    'active': 'Ativa',
    'canceled': 'Cancelada',
    'past_due': 'Em Atraso',
    'incomplete': 'Incompleta'
  };
  return statusMap[status] || status || '-';
};

// Conversion rate tier formatting
export const formatConversionRateTier = (tier) => {
  if (!tier) return '-';
  return tier.charAt(0).toUpperCase() + tier.slice(1);
};

// Activity module formatting
export const formatActivityModule = (module) => {
  if (!module) return '-';
  const moduleMap = {
    'patient': 'Paciente',
    'schedule': 'Agendamento',
    'finance': 'Financeiro',
    'analytics': 'Analytics'
  };
  return moduleMap[module] || module;
};

// Activity feature formatting
export const formatActivityFeature = (feature) => {
  if (!feature) return '-';
  const featureMap = {
    'medical_record': 'Prontuário',
    'appointment': 'Consulta',
    'payment': 'Pagamento',
    'report': 'Relatório'
  };
  return featureMap[feature] || feature;
};
