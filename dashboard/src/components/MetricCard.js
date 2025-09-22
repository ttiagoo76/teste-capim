import React, { memo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const MetricCard = ({ 
  title, 
  value, 
  change, 
  changeType = 'positive', 
  icon: Icon,
  subtitle 
}) => {
  const isPositive = changeType === 'positive';
  const changeColor = isPositive ? 'text-success-600' : 'text-danger-600';
  const changeBg = isPositive ? 'bg-success-50' : 'bg-danger-50';
  const ChangeIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <div className="metric-card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className="p-3 bg-primary-50 rounded-lg">
            <Icon className="w-6 h-6 text-primary-600" />
          </div>
        )}
      </div>
      
      {change !== undefined && (
        <div className="mt-4 flex items-center">
          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${changeBg} ${changeColor}`}>
            <ChangeIcon className="w-3 h-3 mr-1" />
            {change}
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(MetricCard);
