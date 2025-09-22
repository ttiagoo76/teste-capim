// Type definitions for better code documentation
// Note: This is a JavaScript project, but these serve as documentation

/**
 * @typedef {Object} Clinic
 * @property {string} clinic_id - Unique clinic identifier
 * @property {string} city - Clinic city
 * @property {string} state - Clinic state
 * @property {string} region - Clinic region
 * @property {string} registration_date - Registration date
 * @property {string} trial_status - Trial status (not_started, active, completed)
 * @property {string} subscription_status - Subscription status (none, active, cancelled)
 * @property {number} total_activities - Total activities count
 * @property {number} conversion_days - Days to conversion
 */

/**
 * @typedef {Object} Summary
 * @property {number} total_clinicas - Total clinics count
 * @property {number} elegiveis_para_analise - Eligible for analysis count
 * @property {Object} estatisticas_teste - Trial statistics
 * @property {Object} estatisticas_assinatura - Subscription statistics
 * @property {Object} estatisticas_atividade - Activity statistics
 */

/**
 * @typedef {Object} Metrics
 * @property {Array} monthly_acquisition - Monthly acquisition data
 * @property {Array} regional_breakdown - Regional breakdown data
 */

/**
 * @typedef {Object} ApiResponse
 * @property {any} data - Response data
 * @property {boolean} loading - Loading state
 * @property {string|null} error - Error message
 */

/**
 * @typedef {Object} FilterState
 * @property {string} dateRange - Date range filter
 * @property {string} region - Region filter
 * @property {string} trialStatus - Trial status filter
 * @property {string} subscriptionStatus - Subscription status filter
 */

export const TYPES = {
  CLINIC: 'clinic',
  SUMMARY: 'summary',
  METRICS: 'metrics',
  API_RESPONSE: 'api_response',
  FILTER_STATE: 'filter_state'
};
