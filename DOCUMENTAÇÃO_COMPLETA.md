# 📊 Capim - Dashboard de Análise de Clínicas

## 🎯 Visão Geral
Sistema completo de análise de dados de aquisição de clínicas para a Capim, focado na conversão do período de teste e métricas de assinatura. Inclui processamento de dados, modelo unificado e dashboard operacional.

---

## 🚀 Início Rápido

### Pré-requisitos
- **Python 3.8+** (obrigatório)
- **Navegador web moderno** (Chrome, Firefox, Safari, Edge)
- **SQLite** (incluído com Python)

### Configuração em 3 Passos

#### 1️⃣ **Instalar Dependências**
```bash
cd case_capim
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
```

#### 2️⃣ **Processar Dados**
```bash
python run_analysis.py
```

#### 3️⃣ **Iniciar Sistema**
```bash
python start_dashboard.py
```

**✅ Pronto!** O dashboard estará disponível em `http://localhost:3000`

---

## 📁 Estrutura do Projeto

```
case_capim/
├── 📊 data/                    # Dados brutos e processados
│   ├── clinics.csv            # Dados das clínicas
│   ├── subscriptions.csv      # Dados das assinaturas
│   ├── activities.csv         # Dados das atividades
│   └── unified_clinic_model.csv # Modelo unificado
├── 🐍 src/                     # Código Python
│   ├── data_processing/       # Processamento de dados
│   ├── models/               # Modelos de dados
│   └── utils/                # Utilitários
├── 🌐 api/                     # API FastAPI
│   └── main.py               # Servidor da API
├── 📱 dashboard/              # Dashboard web
│   ├── index.html            # Dashboard principal
│   ├── app.js                # Lógica JavaScript
│   └── styles.css            # Estilos CSS
├── 📋 sql/                    # Scripts SQL
├── 🚀 Scripts Principais      # Scripts essenciais
│   ├── start_dashboard.py    # Iniciar sistema completo
│   ├── run_analysis.py       # Processar dados
│   ├── setup.py              # Configuração automática
│   └── config.py             # Configurações
└── 📚 Documentação
    ├── README.md              # Visão geral
    └── DOCUMENTAÇÃO_COMPLETA.md # Documentação detalhada
```

---

## 🚀 Scripts Principais

### Scripts Essenciais (manter)
- **`start_dashboard.py`**: Inicia o sistema completo (API + Dashboard)
- **`run_analysis.py`**: Processa dados e cria modelo unificado
- **`setup.py`**: Configuração automática do projeto
- **`config.py`**: Configurações do banco de dados e aplicação

### Scripts Removidos (não necessários)
- ~~`debug_integrator.py`~~ - Script de debug para desenvolvimento
- ~~`run_without_database.py`~~ - Versão alternativa sem banco (redundante)
- ~~`test_api.py`~~ - Script de teste da API
- ~~`test_setup.py`~~ - Script de teste de configuração
- ~~`test_sqlite_setup.py`~~ - Script de teste do SQLite
- ~~`test_static_dashboard.py`~~ - Script de teste do dashboard

### Como Usar os Scripts
```bash
# 1. Configuração inicial (opcional)
python setup.py

# 2. Processar dados
python run_analysis.py

# 3. Iniciar sistema completo
python start_dashboard.py
```

---

## 📊 Modelo de Dados Unificado

### Fontes de Dados
1. **Clínicas** (`clinics.csv`): Informações básicas e timestamps importantes
2. **Assinaturas** (`subscriptions.csv`): Dados de pagamento recorrente
3. **Atividades** (`activities.csv`): Atividades durante o período de teste

### Campos Principais

#### 🏥 Informações da Clínica
- `clinic_id`: Identificador único
- `registration_date`: Data de registro
- `trial_start_date` / `trial_end_date`: Período de teste
- `business_segmentation`: Tipo (individual/rede)
- `is_chain_clinic`: Se é clínica de rede
- `city`, `state`, `region`: Localização

#### 📈 Métricas de Conversão
- `has_subscription`: Tem assinatura
- `converted_to_subscription`: Convertido para assinatura
- `conversion_days`: Dias para conversão
- `subscription_status`: Status da assinatura (active/cancelled)

#### 📊 Métricas de Atividade
- `total_activities`: Total de atividades
- `valid_activities`: Atividades válidas
- `most_used_module`: Módulo mais usado
- `last_activity_date`: Última atividade

#### 🎯 Flags de Análise
- `is_eligible_for_analysis`: Elegível para análise (exclui redes)
- `is_active_clinic`: Clínica ativa
- `trial_status`: Status do teste (not_started/active/completed)

---

## 🎛️ Dashboard - Funcionalidades

### 📊 Página Principal
- **Métricas Principais**: Total de clínicas, testes ativos, conversões, assinaturas ativas
- **Gráficos Mensais**: Tendências de registro e conversão
- **Status dos Testes**: Distribuição por status
- **Resumo de Atividades**: Engajamento das clínicas

### 🏥 Página de Clínicas
- **Lista Paginada**: Todas as clínicas com filtros
- **Busca**: Por nome, cidade, status
- **Detalhes**: Informações completas de cada clínica

### 📈 Página de Análises
- **Tendências de Conversão**: Análise histórica
- **Análise Regional**: Performance por região
- **Padrões de Atividade**: Uso de funcionalidades

---

## 🔧 Configuração Avançada

### Banco de Dados
**SQLite (Padrão)**: Sem configuração necessária
- Arquivo: `data/capim_analysis.db`
- Criado automaticamente

**PostgreSQL (Opcional)**:
```python
# config.py
DB_CONFIG = {
    'host': 'localhost',
    'port': '5432',
    'database': 'capim_analysis',
    'user': 'seu_usuario',
    'password': 'sua_senha'
}
```

### Variáveis de Ambiente
Criar arquivo `.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=capim_analysis
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
```

---

## 📋 Regras de Negócio

### 🚫 Exclusão de Redes
- Clínicas com `is_chain_clinic = TRUE` são excluídas da análise de conversão
- Usam apenas financiamento Capim, não seguem fluxo de assinatura
- `is_eligible_for_analysis = FALSE` para clínicas de rede

### ⏱️ Status do Teste
- **Não Iniciado**: Sem data de início
- **Ativo**: Tem início mas sem fim (duração > 30 dias)
- **Concluído**: Tem início e fim (duração 1-30 dias)

### 📊 Cálculo de Conversão
- Apenas clínicas elegíveis (`is_eligible_for_analysis = TRUE`)
- Taxa de conversão = clínicas convertidas / clínicas elegíveis
- Dias para conversão = data da primeira assinatura - data de registro

---

## 🔍 Consultas SQL Úteis

### Relatório Mensal de Aquisição
```sql
SELECT 
    strftime('%Y-%m', registration_date) as mes,
    COUNT(*) as registros,
    COUNT(CASE WHEN converted_to_subscription = 1 THEN 1 END) as conversoes,
    ROUND(COUNT(CASE WHEN converted_to_subscription = 1 THEN 1 END) * 100.0 / COUNT(*), 2) as taxa_conversao
FROM unified_clinic_model
WHERE is_eligible_for_analysis = 1
GROUP BY strftime('%Y-%m', registration_date)
ORDER BY mes;
```

### Análise de Engajamento
```sql
SELECT 
    most_used_module,
    COUNT(*) as total_clinicas,
    AVG(total_activities) as media_atividades,
    AVG(conversion_days) as media_dias_conversao
FROM unified_clinic_model
WHERE is_eligible_for_analysis = 1 AND total_activities > 0
GROUP BY most_used_module
ORDER BY total_clinicas DESC;
```

---

---

## 📊 Métricas Principais

### 🎯 KPIs de Aquisição
- **Total de Clínicas**: 2.219 (agosto-setembro 2023)
- **Elegíveis para Análise**: 2.076 (excluindo redes)
- **Taxa de Conversão**: 18.4%
- **Clínicas Convertidas**: 382

### 📈 Status dos Testes
- **Não Iniciados**: 63
- **Ativos**: 35
- **Concluídos**: 2.121

### 🏥 Assinaturas
- **Com Assinatura**: 382
- **Assinaturas Ativas**: 338
- **Taxa de Churn**: Calculada dinamicamente

### 📊 Atividades
- **Clínicas com Atividade**: 1.070
- **Média de Atividades/Clínica**: 6.3
- **Média de Atividades Válidas/Clínica**: 3.7

---

## 🚀 Próximos Passos

### 🔄 Melhorias Imediatas
1. **Integração de Dados Reais**: Substituir dados de exemplo
2. **Autenticação**: Adicionar login de usuários
3. **Notificações**: Alertas para métricas importantes

### 📈 Expansões Futuras
1. **Machine Learning**: Modelos preditivos de conversão
2. **Tempo Real**: Sincronização de dados em tempo real
3. **Mobile**: App móvel para monitoramento
4. **Relatórios**: Geração automática de relatórios

---

### 📋 Checklist de Verificação
- [ ] Python 3.8+ instalado
- [ ] Ambiente virtual ativado
- [ ] Dependências instaladas (`pip install -r requirements.txt`)
- [ ] Dados processados (`python run_analysis.py`)
- [ ] API rodando (`python api/main.py`)
- [ ] Dashboard acessível (`http://localhost:3000`)

### 🔍 Arquivos de Log
- **Processamento**: `data_processing.log`
- **API**: Console do terminal
- **Dashboard**: Console do navegador (F12)

### 📚 Documentação Adicional
- **API Docs**: `http://localhost:8000/docs`
- **Código Fonte**: Comentários inline
- **Documentação Completa**: `DOCUMENTAÇÃO_COMPLETA.md`

---

## ✅ Status do Projeto

**🎉 SUCESSO TOTAL** - Todos os requisitos atendidos:
- ✅ Modelo de dados unificado
- ✅ Integração sem duplicatas
- ✅ Campos de marcos importantes
- ✅ Análises flexíveis de aquisição
- ✅ Exclusão correta de clínicas de rede
- ✅ Dashboard operacional
- ✅ Monitoramento semanal/mensal
- ✅ Implementação Python + SQL
- ✅ Dashboard HTML/CSS/JS personalizado

---

*Documentação gerada automaticamente - Projeto Capim Data Analysis*
