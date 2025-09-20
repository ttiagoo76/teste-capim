# Projeto de Análise de Dados Capim

## Visão Geral
Este projeto analisa dados de aquisição de clínicas para a Capim, focando na conversão do período de teste e métricas de assinatura.

## Fontes de Dados
- **Clínicas**: Informações sobre clínicas registradas e timestamps importantes (teste, credenciamento)
- **Assinaturas**: Dados de esquema de pagamento recorrente com datas de início/fim
- **Atividades**: Todas as atividades realizadas pelas clínicas durante o período de teste

## Requisitos Principais
- Excluir grandes redes/franquias (business_segmentation, is_chain_clinic)
- Rastrear marcos da jornada da clínica (registro, teste, credenciamento, assinatura, cancelamento)
- Suportar análises de aquisição e dashboards
- Monitorar métricas de aquisição de clínicas semanal/mensal

## Estrutura do Projeto
```
case_capim/
├── data/                    # Arquivos de dados brutos
├── src/                     # Código fonte Python
│   ├── data_processing/     # Scripts de integração de dados
│   ├── models/             # Modelos de dados e schemas
│   └── utils/              # Funções utilitárias
├── sql/                    # Scripts SQL e migrações
├── dashboard/              # Dashboard HTML/CSS/JS
└── docs/                   # Documentação
```

## Instruções de Configuração
1. Instalar dependências Python: `pip install -r requirements.txt`
2. Configurar banco de dados SQLite (sem instalação necessária)
3. Executar scripts de processamento de dados
4. Iniciar a API: `python api/main.py`
5. Abrir o dashboard: `dashboard/index.html` no navegador
