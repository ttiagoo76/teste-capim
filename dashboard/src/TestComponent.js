import React from 'react';

const TestComponent = () => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-600">Componente de Teste</h1>
      <p className="text-gray-600 mt-4">Se você consegue ver isso, o aplicativo React está funcionando!</p>
      <div className="mt-4 p-4 bg-green-100 border border-green-400 rounded">
        <p className="text-green-800">✅ React está renderizando corretamente</p>
      </div>
    </div>
  );
};

export default TestComponent;
