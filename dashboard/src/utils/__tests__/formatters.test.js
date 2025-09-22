// Tests for formatters utility functions
import { formatDate, formatNumber, formatPercentage, formatCurrency, formatConversionDays } from '../formatters';

describe('Formatters', () => {
  describe('formatDate', () => {
    test('should format valid date', () => {
      const date = '2023-12-01';
      const result = formatDate(date);
      expect(result).toBe('01/12/2023');
    });

    test('should return "-" for null/undefined', () => {
      expect(formatDate(null)).toBe('-');
      expect(formatDate(undefined)).toBe('-');
    });
  });

  describe('formatNumber', () => {
    test('should format number with locale', () => {
      const number = 1234.56;
      const result = formatNumber(number);
      expect(result).toBe('1.234,56');
    });

    test('should return "-" for null/undefined', () => {
      expect(formatNumber(null)).toBe('-');
      expect(formatNumber(undefined)).toBe('-');
    });
  });

  describe('formatPercentage', () => {
    test('should format percentage', () => {
      const value = 0.1234;
      const result = formatPercentage(value);
      expect(result).toBe('12,3%');
    });

    test('should format percentage with custom decimals', () => {
      const value = 0.1234;
      const result = formatPercentage(value, 2);
      expect(result).toBe('12,34%');
    });
  });

  describe('formatCurrency', () => {
    test('should format currency', () => {
      const value = 1234.56;
      const result = formatCurrency(value);
      expect(result).toBe('R$ 1.234,56');
    });
  });

  describe('formatConversionDays', () => {
    test('should format conversion days', () => {
      const days = 15;
      const result = formatConversionDays(days);
      expect(result).toBe('15 dias');
    });

    test('should return "-" for null/undefined', () => {
      expect(formatConversionDays(null)).toBe('-');
      expect(formatConversionDays(undefined)).toBe('-');
    });
  });
});
