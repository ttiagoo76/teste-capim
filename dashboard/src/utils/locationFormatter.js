/**
 * Formata a localização da clínica de forma elegante
 * @param {Object} clinic - Objeto da clínica
 * @returns {Object} - Objeto com localização formatada
 */
export const formatClinicLocation = (clinic) => {
  const { city, state, region } = clinic;
  
  // Se temos cidade e estado, mostramos ambos
  if (city && state) {
    return {
      primary: `${city}, ${state}`,
      secondary: region || null
    };
  }
  
  // Se temos apenas cidade ou estado
  if (city || state) {
    return {
      primary: city || state,
      secondary: region || null
    };
  }
  
  // Se não temos cidade nem estado, mostramos apenas a região
  return {
    primary: region || 'Localização não informada',
    secondary: null
  };
};

/**
 * Formata a localização para busca
 * @param {Object} clinic - Objeto da clínica
 * @returns {string} - String de busca
 */
export const getLocationSearchString = (clinic) => {
  const { city, state, region } = clinic;
  const parts = [city, state, region].filter(Boolean);
  return parts.join(' ').toLowerCase();
};
