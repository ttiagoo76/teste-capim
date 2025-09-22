// Validation utilities

/**
 * Validates if a value is a valid email
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid email
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates if a value is not empty
 * @param {string} value - Value to validate
 * @returns {boolean} - True if not empty
 */
export const isNotEmpty = (value) => {
  return value && value.trim().length > 0;
};

/**
 * Validates if a value is a valid date
 * @param {string|Date} date - Date to validate
 * @returns {boolean} - True if valid date
 */
export const isValidDate = (date) => {
  if (!date) return false;
  const dateObj = new Date(date);
  return dateObj instanceof Date && !isNaN(dateObj);
};

/**
 * Validates if a value is a positive number
 * @param {number} value - Value to validate
 * @returns {boolean} - True if positive number
 */
export const isPositiveNumber = (value) => {
  return typeof value === 'number' && value > 0;
};

/**
 * Validates clinic data
 * @param {Object} clinic - Clinic object to validate
 * @returns {Object} - Validation result with isValid and errors
 */
export const validateClinic = (clinic) => {
  const errors = [];
  
  if (!isNotEmpty(clinic.clinic_id)) {
    errors.push('Clinic ID is required');
  }
  
  if (!isNotEmpty(clinic.city)) {
    errors.push('City is required');
  }
  
  if (!isNotEmpty(clinic.state)) {
    errors.push('State is required');
  }
  
  if (clinic.registration_date && !isValidDate(clinic.registration_date)) {
    errors.push('Invalid registration date');
  }
  
  if (clinic.total_activities && !isPositiveNumber(clinic.total_activities)) {
    errors.push('Total activities must be a positive number');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
