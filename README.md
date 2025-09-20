# 📊 Capim - Dashboard de Análise de Clínicas

Sistema completo de análise de dados de aquisição de clínicas para a Capim, focado na conversão do período de teste e métricas de assinatura.

## 🚀 Início Rápido

### 1. Instalar Dependências
```bash
cd case_capim
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### 2. Processar Dados
```bash
python run_analysis.py
```

### 3. Iniciar Sistema
```bash
python start_dashboard.py
```

**✅ Pronto!** Acesse o dashboard em `http://localhost:3000`

## 📋 Funcionalidades

- **📊 Dashboard Interativo**: Métricas em tempo real
- **🏥 Gestão de Clínicas**: Lista, busca e filtros
- **📈 Análises Avançadas**: Tendências e insights
- **🔄 Processamento Automático**: Integração de dados
- **📱 Interface Responsiva**: Funciona em qualquer dispositivo

## 📊 Dados Analisados

- **2.219 clínicas** (agosto-setembro 2023)
- **18.4% taxa de conversão**
- **382 clínicas convertidas**
- **1.070 clínicas com atividade**

## 🔧 Tecnologias

- **Backend**: Python + FastAPI + SQLite
- **Frontend**: HTML + CSS + JavaScript + Chart.js
- **Processamento**: Pandas + SQLAlchemy
- **Visualização**: Chart.js + Tailwind CSS

## 📚 Documentação Completa

Para informações detalhadas sobre configuração, modelo de dados e uso avançado, consulte:

**[📖 DOCUMENTAÇÃO_COMPLETA.md](DOCUMENTAÇÃO_COMPLETA.md)**

## 🆘 Suporte

- **API Docs**: `http://localhost:8000/docs`
- **Logs**: `data_processing.log`
- **Console**: F12 no navegador

---

*Projeto desenvolvido para análise de dados de aquisição de clínicas Capim*