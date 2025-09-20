# Capim Unified Data Model Documentation

## Overview
The unified data model combines three data sources (clinics, subscriptions, activities) into a single coherent table that supports comprehensive analysis of clinic acquisition, trial periods, and subscription conversion.

## Data Sources

### 1. Clinics Table
**Source**: `clinics.csv`
**Purpose**: Core clinic information and key timestamps

| Field | Type | Description | Source |
|-------|------|-------------|---------|
| clinic_id | VARCHAR(50) | Unique clinic identifier | Primary key |
| registration_date | TIMESTAMP | When clinic registered | clinics.registration_date |
| trial_start_date | TIMESTAMP | When trial period began | clinics.trial_start_date |
| trial_end_date | TIMESTAMP | When trial period ended | clinics.trial_end_date |
| accreditation_date | TIMESTAMP | When clinic was accredited | clinics.accreditation_date |
| business_segmentation | VARCHAR(20) | individual/chain/franchise | clinics.business_segmentation |
| is_chain_clinic | BOOLEAN | Whether clinic is part of chain | clinics.is_chain_clinic |
| city | VARCHAR(100) | Clinic city | clinics.city |
| state | VARCHAR(2) | Clinic state | clinics.state |
| region | VARCHAR(20) | Geographic region | Derived from state |

### 2. Subscriptions Table
**Source**: `subscriptions.csv`
**Purpose**: Subscription and payment information

| Field | Type | Description | Source |
|-------|------|-------------|---------|
| subscription_id | VARCHAR(50) | Unique subscription identifier | subscriptions.subscription_id |
| clinic_id | VARCHAR(50) | Reference to clinic | subscriptions.clinic_id |
| start_date | TIMESTAMP | Subscription start date | subscriptions.start_date |
| end_date | TIMESTAMP | Subscription end date (if cancelled) | subscriptions.end_date |
| is_active | BOOLEAN | Whether subscription is currently active | Derived from end_date |
| recurrence_frequency | VARCHAR(20) | Payment frequency | subscriptions.recurrence_frequency |

### 3. Activities Table
**Source**: `activities.csv`
**Purpose**: Clinic activity tracking during trial period

| Field | Type | Description | Source |
|-------|------|-------------|---------|
| activity_id | VARCHAR(50) | Unique activity identifier | activities.activity_id |
| clinic_id | VARCHAR(50) | Reference to clinic | activities.clinic_id |
| activity_date | TIMESTAMP | When activity occurred | activities.activity_date |
| module | VARCHAR(100) | Product module | activities.module |
| analytics_domain | VARCHAR(100) | Analytics category | activities.analytics_domain |
| feature | VARCHAR(100) | Specific feature used | activities.feature |
| activity_type | VARCHAR(20) | valid/invalid | activities.activity_type |
| is_valid | BOOLEAN | Whether activity is valid | Derived from activity_type |

## Unified Model Fields

### Core Clinic Information
- **clinic_id**: Primary key from clinics table
- **registration_date**: When clinic first registered
- **trial_start_date**: When trial period began
- **trial_end_date**: When trial period ended
- **accreditation_date**: When clinic was accredited
- **business_segmentation**: Clinic type (individual/chain/franchise)
- **is_chain_clinic**: Boolean flag for chain clinics
- **city, state, region**: Geographic information

### Trial Period Metrics
- **trial_duration_days**: Calculated days between trial start and end
- **is_trial_completed**: Boolean indicating if trial was completed
- **trial_status**: not_started/active/completed/expired

### Subscription Metrics
- **has_subscription**: Boolean indicating if clinic has any subscription
- **first_subscription_date**: Date of first subscription
- **current_subscription_id**: ID of most recent subscription
- **subscription_status**: none/active/cancelled/expired
- **total_subscriptions**: Count of all subscriptions for clinic
- **subscription_cancellation_date**: Date of most recent cancellation

### Conversion Metrics
- **converted_to_subscription**: Boolean indicating conversion
- **conversion_days**: Days from registration to first subscription
- **conversion_rate_tier**: fast/medium/slow based on conversion speed

### Activity Metrics
- **total_activities**: Count of all activities
- **valid_activities**: Count of valid activities only
- **activity_days**: Number of unique days with activity
- **most_used_module**: Most frequently used module
- **most_used_feature**: Most frequently used feature
- **last_activity_date**: Date of most recent activity

### Analysis Flags
- **is_eligible_for_analysis**: Excludes chain clinics (TRUE for individual clinics)
- **is_active_clinic**: Has recent activity or active subscription

## Business Rules

### Chain Clinic Exclusion
- Clinics with `is_chain_clinic = TRUE` are excluded from subscription conversion analysis
- These clinics only use Capim Financing and don't follow the subscription flow
- `is_eligible_for_analysis = FALSE` for chain clinics

### Trial Status Logic
- **not_started**: No trial_start_date
- **active**: Has trial_start_date but no trial_end_date and within trial period
- **completed**: Has both trial_start_date and trial_end_date

### Conversion Calculation
- Only considers clinics with `is_eligible_for_analysis = TRUE`
- Conversion rate = converted clinics / eligible clinics
- Conversion days = first_subscription_date - registration_date

### Activity Validation
- Activities are marked as valid/invalid based on `activity_type` field
- Only activities during trial period are included
- Activity metrics help understand engagement patterns

## Key Metrics for Analysis

### Acquisition Metrics
- Total registrations by month/region
- Trial completion rates
- Conversion rates by segment

### Engagement Metrics
- Activity frequency per clinic
- Most used features/modules
- Activity patterns during trial

### Conversion Analysis
- Time to conversion distribution
- Conversion rates by region/segment
- Factors influencing conversion

## Data Quality Considerations

### Required Fields
- clinic_id, registration_date, business_segmentation, is_chain_clinic

### Data Validation
- Date consistency checks
- Duplicate detection
- Referential integrity between tables

### Missing Data Handling
- Optional fields allow NULL values
- Calculated fields use NULL when source data is missing
- Analysis flags provide clear inclusion/exclusion criteria

## Usage Examples

### Monthly Acquisition Analysis
```sql
SELECT 
    DATE_TRUNC('month', registration_date) as month,
    COUNT(*) as registrations,
    COUNT(*) FILTER (WHERE converted_to_subscription) as conversions,
    ROUND(COUNT(*) FILTER (WHERE converted_to_subscription)::DECIMAL / COUNT(*) * 100, 2) as conversion_rate
FROM unified_clinic_model
WHERE is_eligible_for_analysis
GROUP BY DATE_TRUNC('month', registration_date)
ORDER BY month;
```

### Regional Performance
```sql
SELECT 
    region,
    COUNT(*) as total_clinics,
    COUNT(*) FILTER (WHERE converted_to_subscription) as conversions,
    ROUND(COUNT(*) FILTER (WHERE converted_to_subscription)::DECIMAL / COUNT(*) * 100, 2) as conversion_rate
FROM unified_clinic_model
WHERE is_eligible_for_analysis
GROUP BY region
ORDER BY conversion_rate DESC;
```

### Activity Engagement Analysis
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
