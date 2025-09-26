import React, { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { API_ENDPOINTS } from '../../utils/constants';

const ApiTest = () => {
  const [testResults, setTestResults] = useState({});
  
  const { data: clinicsData, loading: clinicsLoading, error: clinicsError } = useApi(API_ENDPOINTS.CLINICS);
  const { data: summaryData, loading: summaryLoading, error: summaryError } = useApi(API_ENDPOINTS.SUMMARY);

  useEffect(() => {
    setTestResults({
      clinics: {
        data: clinicsData,
        loading: clinicsLoading,
        error: clinicsError
      },
      summary: {
        data: summaryData,
        loading: summaryLoading,
        error: summaryError
      }
    });
  }, [clinicsData, clinicsLoading, clinicsError, summaryData, summaryLoading, summaryError]);

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
      <h4 className="text-sm font-medium text-blue-800 mb-2">API Test Results</h4>
      <div className="space-y-2">
        <div>
          <strong>Clinics API:</strong>
          <span className={`ml-2 px-2 py-1 rounded text-xs ${
            clinicsLoading ? 'bg-yellow-100 text-yellow-800' :
            clinicsError ? 'bg-red-100 text-red-800' :
            'bg-green-100 text-green-800'
          }`}>
            {clinicsLoading ? 'Loading...' : clinicsError ? 'Error' : 'Success'}
          </span>
        </div>
        <div>
          <strong>Summary API:</strong>
          <span className={`ml-2 px-2 py-1 rounded text-xs ${
            summaryLoading ? 'bg-yellow-100 text-yellow-800' :
            summaryError ? 'bg-red-100 text-red-800' :
            'bg-green-100 text-green-800'
          }`}>
            {summaryLoading ? 'Loading...' : summaryError ? 'Error' : 'Success'}
          </span>
        </div>
      </div>
      <pre className="text-xs text-blue-700 overflow-auto max-h-40 mt-2">
        {JSON.stringify(testResults, null, 2)}
      </pre>
    </div>
  );
};

export default ApiTest;
