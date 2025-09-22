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
