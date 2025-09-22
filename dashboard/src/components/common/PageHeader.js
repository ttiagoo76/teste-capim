import React, { memo } from 'react';

const PageHeader = ({ 
  title, 
  subtitle, 
  actions, 
  className = '' 
}) => {
  return (
    <div className={`mb-8 ${className}`}>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          {subtitle && (
            <p className="text-gray-600 mt-2">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex gap-3">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(PageHeader);
