# Instruções de Configuração - Projeto Capim

## 🚀 Configuração Rápida

### Pré-requisitos
- Python 3.8 ou superior
- SQLite (incluído com Python)
- Navegador web moderno (Chrome, Firefox, Safari, Edge)

### Opção 1: Configuração Automatizada (Recomendada)
```bash
cd case_capim
python setup.py
```

### Opção 2: Configuração Manual
```bash
cd case_capim

# 1. Criar ambiente virtual
python -m venv venv

# 2. Ativar ambiente virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 3. Instalar dependências Python
pip install -r requirements.txt

# 4. Mover arquivos CSV para o diretório data
move clinics.csv data\
move subscriptions.csv data\
move activity.csv data\activities.csv

# 5. Executar processamento de dados
python src\data_processing\main.py

# 6. Iniciar API (terminal separado)
python api\main.py

# 7. Abrir dashboard no navegador
# Abra o arquivo dashboard/index.html no seu navegador
# Ou use um servidor local simples:
# cd dashboard
# python -m http.server 3000
# Depois acesse: http://localhost:3000
```

## 📊 Estrutura de Arquivos Esperada

```
case_capim/
├── data/
│   ├── clinics.csv          # Dados das clínicas
│   ├── subscriptions.csv    # Dados das assinaturas
│   ├── activities.csv       # Dados das atividades
│   └── capim_analysis.db    # Banco SQLite (criado automaticamente)
├── src/
├── sql/
├── api/
└── dashboard/
```

## 🔧 Configuração do Banco de Dados

### SQLite (Padrão - Sem Instalação)
O projeto usa SQLite por padrão, que não requer instalação adicional:
- Banco de dados: `data/capim_analysis.db`
- Configuração: `config.py`

### PostgreSQL (Opcional)
Se quiser usar PostgreSQL:
1. Instalar PostgreSQL
2. Atualizar `config.py`:
```python
DB_CONFIG = {
    'database': 'capim_analysis',
    'db_type': 'postgresql'
}
```

## 🐍 Solução de Problemas Python

### Erro: "pip não encontrado"
```bash
# Usar python -m pip em vez de pip
python -m pip install -r requirements.txt
```

### Erro: "módulo não encontrado"
```bash
# Verificar se o ambiente virtual está ativo
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate
```

### Erro: "numpy não instala"
```bash
# Instalar pacotes um por um
pip install pandas
pip install sqlalchemy
pip install fastapi
```

## 🌐 Solução de Problemas do Dashboard

### Dashboard não carrega
- Verificar se a API está rodando na porta 8000
- Abrir o console do navegador (F12) para ver erros
- Verificar se o arquivo index.html está no diretório dashboard/

### Gráficos não aparecem
- Verificar se Chart.js está carregando (console do navegador)
- Verificar se a API retorna dados válidos
- Verificar conexão com a API (http://localhost:8000)

## 📱 Acessando a Aplicação

### Dashboard
- Abrir arquivo: dashboard/index.html no navegador
- Ou servidor local: http://localhost:3000 (se usando python -m http.server)
- Funcionalidades: Visualização de métricas, análise de clínicas

### API
- URL: http://localhost:8000
- Documentação: http://localhost:8000/docs
- Funcionalidades: Endpoints para dados

### Banco de Dados
- SQLite: `data/capim_analysis.db`
- Visualizar: Use DB Browser for SQLite ou similar

## 🔍 Verificação da Instalação

### Testar Python
```bash
python -c "import pandas, sqlalchemy, fastapi; print('✅ Dependências Python OK')"
```

### Testar Dashboard
```bash
# Abrir dashboard/index.html no navegador
# Verificar se carrega sem erros no console (F12)
```

### Testar Banco de Dados
```bash
python test_sqlite_setup.py
```

## 📋 Checklist de Configuração

- [ ] Python 3.8+ instalado
- [ ] Navegador web moderno instalado
- [ ] Ambiente virtual criado e ativado
- [ ] Dependências Python instaladas
- [ ] Arquivos CSV movidos para `data/`
- [ ] Banco de dados SQLite criado
- [ ] API iniciada (porta 8000)
- [ ] Dashboard aberto no navegador

## 🆘 Suporte

### Logs de Erro
- Python: Verificar `data_processing.log`
- Dashboard: Verificar console do navegador (F12)
- API: Verificar saída do terminal

### Arquivos de Configuração
- `config.py`: Configuração do banco de dados
- `requirements.txt`: Dependências Python
- `dashboard/index.html`: Dashboard principal
- `dashboard/styles.css`: Estilos do dashboard
- `dashboard/app.js`: Lógica JavaScript

### Comandos Úteis
```bash
# Verificar status dos processos
netstat -an | findstr :8000  # API

# Parar processos
# Ctrl+C no terminal onde está rodando

# Limpar e reinstalar
rm -rf venv
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Servidor local para dashboard (opcional)
cd dashboard
python -m http.server 3000
```

## 🎯 Próximos Passos Após Configuração

1. **Explorar Dashboard**: Navegar pelas diferentes páginas
2. **Analisar Dados**: Verificar métricas e visualizações
3. **Personalizar**: Ajustar configurações conforme necessário
4. **Integrar Dados Reais**: Substituir dados de exemplo
5. **Expandir Funcionalidades**: Adicionar novas análises
