import React from 'react';
import { formatClinicLocation } from '../../utils/locationFormatter';

const ClinicLocation = ({ clinic, className = '' }) => {
  const location = formatClinicLocation(clinic);

  return (
    <div className={className}>
      <div className="text-sm text-gray-900">{location.primary}</div>
      {location.secondary && (
        <div className="text-sm text-gray-500">{location.secondary}</div>
      )}
    </div>
  );
};

export default ClinicLocation;
