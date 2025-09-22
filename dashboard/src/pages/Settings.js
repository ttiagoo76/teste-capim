import React from 'react';
import PageHeader from '../components/common/PageHeader';
import { Settings as SettingsIcon, User, Bell, Shield, Database } from 'lucide-react';

const Settings = () => {
  return (
    <div className="p-6">
      <PageHeader
        title="Configurações"
        subtitle="Gerencie as configurações da sua conta e preferências"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <div className="card">
          <div className="flex items-center mb-6">
            <User className="w-5 h-5 text-gray-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Perfil</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="Seu nome"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                className="input-field"
                placeholder="seu@email.com"
              />
            </div>
            <button className="btn-primary">
              Salvar Alterações
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="flex items-center mb-6">
            <Bell className="w-5 h-5 text-gray-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Notificações</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Email de Relatórios</p>
                <p className="text-sm text-gray-500">Receber relatórios semanais por email</p>
              </div>
              <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Alertas de Conversão</p>
                <p className="text-sm text-gray-500">Notificar sobre mudanças na taxa de conversão</p>
              </div>
              <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Atualizações do Sistema</p>
                <p className="text-sm text-gray-500">Receber notificações sobre atualizações</p>
              </div>
              <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" defaultChecked />
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="card">
          <div className="flex items-center mb-6">
            <Database className="w-5 h-5 text-gray-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Gerenciamento de Dados</h3>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-4">
                Gerencie seus dados e configurações de privacidade
              </p>
              <button className="btn-secondary mr-3">
                Exportar Dados
              </button>
              <button className="btn-secondary">
                Limpar Cache
              </button>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="card">
          <div className="flex items-center mb-6">
            <Shield className="w-5 h-5 text-gray-600 mr-3" />
            <h3 className="text-lg font-semibold text-gray-900">Segurança</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha Atual
              </label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nova Senha
              </label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
              />
            </div>
            <button className="btn-primary">
              Alterar Senha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
