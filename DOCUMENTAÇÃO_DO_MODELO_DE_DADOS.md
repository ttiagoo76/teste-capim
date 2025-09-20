# Documentação do Modelo de Dados Unificado Capim

## Visão Geral
O modelo de dados unificado combina três fontes de dados (clínicas, assinaturas, atividades) em uma única tabela coerente que suporta análise abrangente de aquisição de clínicas, períodos de teste e conversão de assinatura.

## Fontes de Dados

### 1. Tabela de Clínicas
**Fonte**: `clinics.csv`
**Propósito**: Informações principais da clínica e timestamps importantes

| Campo | Tipo | Descrição | Fonte |
|-------|------|-----------|--------|
| clinic_id | VARCHAR(50) | Identificador único da clínica | Chave primária |
| registration_date | TIMESTAMP | Quando a clínica se registrou | clinics.registration_date |
| trial_start_date | TIMESTAMP | Quando o período de teste começou | clinics.trial_start_date |
| trial_end_date | TIMESTAMP | Quando o período de teste terminou | clinics.trial_end_date |
| accreditation_date | TIMESTAMP | Quando a clínica foi credenciada | clinics.accreditation_date |
| business_segmentation | VARCHAR(20) | individual/rede/franquia | clinics.business_segmentation |
| is_chain_clinic | BOOLEAN | Se a clínica faz parte de uma rede | clinics.is_chain_clinic |
| city | VARCHAR(100) | Cidade da clínica | clinics.city |
| state | VARCHAR(2) | Estado da clínica | clinics.state |
| region | VARCHAR(20) | Região geográfica | Derivado do estado |

### 2. Tabela de Assinaturas
**Fonte**: `subscriptions.csv`
**Propósito**: Informações de assinatura e pagamento

| Campo | Tipo | Descrição | Fonte |
|-------|------|-----------|--------|
| subscription_id | VARCHAR(50) | Identificador único da assinatura | subscriptions.subscription_id |
| clinic_id | VARCHAR(50) | Referência à clínica | subscriptions.clinic_id |
| start_date | TIMESTAMP | Data de início da assinatura | subscriptions.start_date |
| end_date | TIMESTAMP | Data de fim da assinatura (se cancelada) | subscriptions.end_date |
| is_active | BOOLEAN | Se a assinatura está ativa atualmente | Derivado de end_date |
| recurrence_frequency | VARCHAR(20) | Frequência de pagamento | subscriptions.recurrence_frequency |

### 3. Tabela de Atividades
**Fonte**: `activities.csv`
**Propósito**: Rastreamento de atividades da clínica durante o período de teste

| Campo | Tipo | Descrição | Fonte |
|-------|------|-----------|--------|
| activity_id | VARCHAR(50) | Identificador único da atividade | activities.activity_id |
| clinic_id | VARCHAR(50) | Referência à clínica | activities.clinic_id |
| activity_date | TIMESTAMP | Quando a atividade ocorreu | activities.activity_date |
| module | VARCHAR(100) | Módulo do produto | activities.module |
| analytics_domain | VARCHAR(100) | Categoria de análise | activities.analytics_domain |
| feature | VARCHAR(100) | Recurso específico usado | activities.feature |
| activity_type | VARCHAR(20) | válida/inválida | activities.activity_type |
| is_valid | BOOLEAN | Se a atividade é válida | Derivado de activity_type |

## Campos do Modelo Unificado

### Informações Principais da Clínica
- **clinic_id**: Chave primária da tabela de clínicas
- **registration_date**: Quando a clínica se registrou pela primeira vez
- **trial_start_date**: Quando o período de teste começou
- **trial_end_date**: Quando o período de teste terminou
- **accreditation_date**: Quando a clínica foi credenciada
- **business_segmentation**: Tipo de clínica (individual/rede/franquia)
- **is_chain_clinic**: Flag booleana para clínicas de rede
- **city, state, region**: Informações geográficas

### Métricas do Período de Teste
- **trial_duration_days**: Dias calculados entre início e fim do teste
- **is_trial_completed**: Booleano indicando se o teste foi concluído
- **trial_status**: não_iniciado/ativo/concluído/expirado

### Métricas de Assinatura
- **has_subscription**: Booleano indicando se a clínica tem alguma assinatura
- **first_subscription_date**: Data da primeira assinatura
- **current_subscription_id**: ID da assinatura mais recente
- **subscription_status**: nenhuma/ativa/cancelada/expirada
- **total_subscriptions**: Contagem de todas as assinaturas da clínica
- **subscription_cancellation_date**: Data do cancelamento mais recente

### Métricas de Conversão
- **converted_to_subscription**: Booleano indicando conversão
- **conversion_days**: Dias do registro até a primeira assinatura
- **conversion_rate_tier**: rápido/médio/lento baseado na velocidade de conversão

### Métricas de Atividade
- **total_activities**: Contagem de todas as atividades
- **valid_activities**: Contagem apenas de atividades válidas
- **activity_days**: Número de dias únicos com atividade
- **most_used_module**: Módulo mais frequentemente usado
- **most_used_feature**: Recurso mais frequentemente usado
- **last_activity_date**: Data da atividade mais recente

### Flags de Análise
- **is_eligible_for_analysis**: Exclui clínicas de rede (TRUE para clínicas individuais)
- **is_active_clinic**: Tem atividade recente ou assinatura ativa

## Regras de Negócio

### Exclusão de Clínicas de Rede
- Clínicas com `is_chain_clinic = TRUE` são excluídas da análise de conversão de assinatura
- Essas clínicas usam apenas o Capim Financing e não seguem o fluxo de assinatura
- `is_eligible_for_analysis = FALSE` para clínicas de rede

### Lógica de Status de Teste
- **não_iniciado**: Sem trial_start_date
- **ativo**: Tem trial_start_date mas sem trial_end_date e dentro do período de teste
- **concluído**: Tem tanto trial_start_date quanto trial_end_date

### Cálculo de Conversão
- Considera apenas clínicas com `is_eligible_for_analysis = TRUE`
- Taxa de conversão = clínicas convertidas / clínicas elegíveis
- Dias de conversão = primeira data de assinatura - data de registro

### Validação de Atividades
- Atividades são marcadas como válidas/inválidas baseadas no campo `activity_type`
- Apenas atividades durante o período de teste são incluídas
- Métricas de atividade ajudam a entender padrões de engajamento

## Métricas Principais para Análise

### Métricas de Aquisição
- Total de registros por mês/região
- Taxas de conclusão de teste
- Taxas de conversão por segmento

### Métricas de Engajamento
- Frequência de atividade por clínica
- Recursos/módulos mais usados
- Padrões de atividade durante o teste

### Análise de Conversão
- Distribuição de tempo para conversão
- Taxas de conversão por região/segmento
- Fatores que influenciam a conversão

## Considerações de Qualidade de Dados

### Campos Obrigatórios
- clinic_id, registration_date, business_segmentation, is_chain_clinic

### Validação de Dados
- Verificações de consistência de data
- Detecção de duplicatas
- Integridade referencial entre tabelas

### Tratamento de Dados Ausentes
- Campos opcionais permitem valores NULL
- Campos calculados usam NULL quando dados de origem estão ausentes
- Flags de análise fornecem critérios claros de inclusão/exclusão

## Exemplos de Uso

### Análise de Aquisição Mensal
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

### Performance Regional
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

### Análise de Engajamento de Atividades
```sql
SELECT 
    most_used_module,
    COUNT(*) as clinic_count,
    AVG(total_activities) as avg_activities,
    AVG(conversion_days) as avg_conversion_days
FROM unified_clinic_model
WHERE is_eligible_for_analysis AND total_activities > 0
GROUP BY most_used_module
ORDER BY clinic_count DESC;
```
