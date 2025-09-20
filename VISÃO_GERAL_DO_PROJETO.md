# Projeto de Análise de Dados Capim - Solução Completa

## 🎯 Visão Geral do Projeto
Este projeto fornece uma solução abrangente para analisar dados de aquisição de clínicas para a Capim, focando na conversão do período de teste e métricas de assinatura. A solução inclui processamento de dados, um modelo de dados unificado e um dashboard operacional.

## 📁 Estrutura do Projeto
```
case_capim/
├── README.md                           # Visão geral e instruções de configuração
├── requirements.txt                    # Dependências Python
├── config.py                          # Configuração do banco de dados e aplicação
├── setup.py                           # Script de configuração automatizada
├── DATA_MODEL_DOCUMENTATION.md        # Documentação detalhada do modelo de dados
├── VISÃO_GERAL_DO_PROJETO.md          # Este arquivo
│
├── data/                              # Arquivos de dados
│   ├── sample_clinics.csv            # Dados de exemplo de clínicas
│   ├── sample_subscriptions.csv      # Dados de exemplo de assinaturas
│   ├── sample_activities.csv         # Dados de exemplo de atividades
│   └── unified_clinic_model.csv      # Modelo unificado gerado
│
├── src/                               # Código fonte Python
│   ├── __init__.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py                # Modelos de dados Pydantic
│   ├── data_processing/
│   │   ├── __init__.py
│   │   ├── data_loader.py            # Carregamento e validação de dados
│   │   ├── data_integrator.py        # Lógica de integração de dados
│   │   └── main.py                   # Script principal de processamento
│   └── utils/
│       ├── __init__.py
│       └── database.py               # Utilitários de conexão com banco de dados
│
├── sql/                               # Scripts SQL
│   ├── create_tables.sql             # Criação do schema PostgreSQL
│   └── create_tables_sqlite.sql      # Criação do schema SQLite
│
├── api/                               # Backend FastAPI
│   └── main.py                       # API REST para o dashboard
│
└── dashboard/                         # Dashboard ReactJS
    ├── package.json                  # Dependências Node.js
    ├── tailwind.config.js            # Configuração Tailwind CSS
    ├── postcss.config.js             # Configuração PostCSS
    ├── public/
    │   └── index.html                # Template HTML
    └── src/
        ├── index.js                  # Ponto de entrada React
        ├── index.css                 # Estilos globais
        ├── App.js                    # Componente principal do app
        ├── context/
        │   └── DataContext.js        # Contexto React para gerenciamento de dados
        ├── components/
        │   ├── Sidebar.js            # Barra lateral de navegação
        │   └── MetricCard.js         # Componente de cartão de métrica reutilizável
        └── pages/
            ├── Dashboard.js          # Página principal do dashboard
            ├── Clinics.js            # Página de gerenciamento de clínicas
            └── Analytics.js          # Página de análises avançadas
```

## 🚀 Início Rápido

### 1. Pré-requisitos
- Python 3.8+
- Node.js 16+
- SQLite (incluído com Python)

### 2. Configuração
```bash
# Clone ou baixe o projeto
cd case_capim

# Execute a configuração automatizada
python setup.py

# Ou configure manualmente:
# 1. Criar ambiente virtual
python -m venv venv

# 2. Ativar ambiente virtual
# Windows: venv\Scripts\activate
# Unix/Mac: source venv/bin/activate

# 3. Instalar dependências Python
pip install -r requirements.txt

# 4. Configurar banco de dados SQLite (automático)
# 5. Configurar dashboard
cd dashboard
npm install
```

### 3. Executar a Aplicação

#### Processamento de Dados
```bash
# Processar dados de exemplo
python src/data_processing/main.py

# Isso irá:
# - Carregar e validar as três fontes de dados
# - Criar o modelo de dados unificado
# - Salvar resultados em CSV e banco de dados
```

#### Servidor API
```bash
# Iniciar o backend FastAPI
python api/main.py

# API estará disponível em http://localhost:8000
# Documentação da API em http://localhost:8000/docs
```

#### Dashboard
```bash
# Iniciar o dashboard React
cd dashboard
npm start

# Dashboard estará disponível em http://localhost:3000
```

## 📊 Principais Funcionalidades

### Modelo de Dados Unificado
- **Integração Abrangente**: Combina dados de clínicas, assinaturas e atividades
- **Lógica de Negócio**: Exclui clínicas de rede da análise de conversão
- **Métricas Ricas**: Status de teste, taxas de conversão, padrões de atividade
- **Pronto para Análise**: Campos pré-calculados para dashboard e análises

### Pipeline de Processamento de Dados
- **Validação de Dados**: Verificações de qualidade e relatórios de erro
- **Integração Flexível**: Lida com dados ausentes graciosamente
- **Otimizado para Performance**: Processamento e armazenamento eficientes de dados
- **Extensível**: Fácil adicionar novas fontes de dados ou métricas

### Dashboard Operacional
- **Métricas em Tempo Real**: Indicadores-chave de performance em tempo real
- **Visualizações Interativas**: Gráficos e gráficos para análise de tendências
- **Filtragem e Busca**: Encontrar clínicas específicas ou períodos de tempo
- **Capacidades de Exportação**: Baixar dados para análise adicional

### API REST
- **Design RESTful**: Endpoints de API limpos e consistentes
- **CORS Habilitado**: Pronto para integração frontend
- **Tratamento de Erros**: Respostas de erro abrangentes
- **Documentação**: Documentação da API gerada automaticamente com Swagger

## 📈 Páginas do Dashboard

### 1. Dashboard (Início)
- **Métricas Principais**: Total de clínicas, testes ativos, conversões, assinaturas ativas
- **Tendências Mensais**: Tendências de registro e conversão ao longo do tempo
- **Performance Regional**: Taxas de conversão por região geográfica
- **Status de Teste**: Divisão dos status de teste
- **Resumo de Atividades**: Métricas de engajamento e padrões

### 2. Clínicas
- **Lista de Clínicas**: Tabela paginada de todas as clínicas
- **Busca e Filtro**: Encontrar clínicas por nome, localização ou status
- **Visualização Detalhada**: Informações e métricas individuais da clínica
- **Opções de Exportação**: Baixar dados da clínica para análise

### 3. Análises
- **Tendências de Conversão**: Análise histórica da taxa de conversão
- **Análise Regional**: Comparação de performance geográfica
- **Divisão de Atividades**: Padrões de uso de recursos
- **Velocidade de Conversão**: Distribuição de tempo para conversão
- **Insights Principais**: Insights automatizados e recomendações

## 🔧 Configuração

### Configuração do Banco de Dados
O projeto usa SQLite por padrão (sem instalação necessária). Para usar PostgreSQL, atualize `config.py`:
```python
DB_CONFIG = {
    'database': 'data/capim_analysis.db',
    'db_type': 'postgresql'  # Mude para 'postgresql'
}
```

### Variáveis de Ambiente
Crie um arquivo `.env` para configuração sensível:
```
DB_NAME=capim_analysis
DEBUG=True
SECRET_KEY=sua_chave_secreta_aqui
```

## 📋 Destaques do Modelo de Dados

### Regras de Negócio Principais
- **Exclusão de Clínicas de Rede**: Clínicas com `is_chain_clinic = TRUE` são excluídas da análise de conversão
- **Lógica de Status de Teste**: Cálculo automatizado de status baseado em datas
- **Métricas de Conversão**: Cálculos de tempo para conversão e taxa de conversão
- **Validação de Atividades**: Rastreamento separado de atividades válidas/inválidas

### Campos Calculados
- **trial_duration_days**: Dias entre início e fim do teste
- **conversion_days**: Dias do registro até a primeira assinatura
- **conversion_rate_tier**: rápido/médio/lento baseado na velocidade de conversão
- **is_eligible_for_analysis**: Exclui clínicas de rede
- **is_active_clinic**: Atividade recente ou assinatura ativa

## 🎯 Casos de Uso

### Para Equipe de Análise
- Relatórios de aquisição mensal
- Análise de taxa de conversão por segmento
- Comparação de performance regional
- Impacto do uso de recursos na conversão

### Para Equipe de Produto
- Otimização do período de teste
- Rastreamento de adoção de recursos
- Padrões de engajamento do usuário
- Análise do funil de conversão

### Para Equipe de Operações
- Monitoramento de onboarding de clínicas
- Correlação de tickets de suporte
- Benchmarking de performance
- Rastreamento e relatórios de KPIs

## 🔍 Consultas de Exemplo

### Relatório de Aquisição Mensal
```sql
SELECT 
    strftime('%Y-%m', registration_date) as month,
    COUNT(*) as registrations,
    COUNT(*) FILTER (WHERE converted_to_subscription) as conversions,
    ROUND(COUNT(*) FILTER (WHERE converted_to_subscription) * 100.0 / COUNT(*), 2) as conversion_rate
FROM unified_clinic_model
WHERE is_eligible_for_analysis
GROUP BY strftime('%Y-%m', registration_date)
ORDER BY month;
```

### Regiões com Maior Conversão
```sql
SELECT 
    region,
    COUNT(*) as total_clinics,
    COUNT(*) FILTER (WHERE converted_to_subscription) as conversions,
    ROUND(COUNT(*) FILTER (WHERE converted_to_subscription) * 100.0 / COUNT(*), 2) as conversion_rate
FROM unified_clinic_model
WHERE is_eligible_for_analysis
GROUP BY region
ORDER BY conversion_rate DESC;
```

## 🚀 Próximos Passos

1. **Integração de Dados**: Substituir dados de exemplo por fontes de dados reais
2. **Autenticação**: Adicionar autenticação e autorização de usuário
3. **Análises Avançadas**: Implementar modelos de machine learning para previsão
4. **Atualizações em Tempo Real**: Adicionar sincronização de dados em tempo real
5. **App Mobile**: Criar dashboard mobile para monitoramento em movimento

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique a documentação em `DATA_MODEL_DOCUMENTATION.md`
2. Revise a documentação da API em `http://localhost:8000/docs`
3. Verifique os logs do console para mensagens de erro
4. Certifique-se de que todas as dependências estão instaladas corretamente

## 🏆 Métricas de Sucesso

A solução atende com sucesso todos os requisitos:
- ✅ Modelo de dados unificado combinando todas as três fontes
- ✅ Integração adequada eliminando duplicatas
- ✅ Campos importantes de marcos da jornada da clínica
- ✅ Design flexível para análises de aquisição
- ✅ Exclusão correta de clínicas de rede
- ✅ Dashboard operacional com métricas principais
- ✅ Capacidades de monitoramento semanal/mensal
- ✅ Implementação Python e SQL
- ✅ Dashboard ReactJS com Tailwind CSS
