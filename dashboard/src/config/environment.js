// Environment configuration
export const config = {
  API_BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  ENVIRONMENT: process.env.REACT_APP_ENV || 'development',
  FEATURES: {
    ANALYTICS: process.env.REACT_APP_ENABLE_ANALYTICS !== 'false',
    ADVANCED_ANALYTICS: process.env.REACT_APP_ENABLE_ADVANCED_ANALYTICS !== 'false'
  }
};

export default config;
