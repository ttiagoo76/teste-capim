import React, { memo } from 'react';
import { STATUS_CONFIG } from '../../utils/constants';

const StatusBadge = ({ 
  status, 
  type = 'trial', 
  className = '' 
}) => {
  const config = STATUS_CONFIG[type.toUpperCase()]?.[status] || STATUS_CONFIG.TRIAL.not_started;
  
  return (
    <span className={`badge ${config.color} ${className}`}>
      {config.label}
    </span>
  );
};

export default memo(StatusBadge);
