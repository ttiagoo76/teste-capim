-- Capim Analysis Database Schema for SQLite
-- This script creates the necessary tables for the Capim clinic analysis

-- Create clinics table
CREATE TABLE IF NOT EXISTS clinics (
    clinic_id TEXT PRIMARY KEY,
    registration_date TIMESTAMP NOT NULL,
    trial_start_date TIMESTAMP,
    trial_end_date TIMESTAMP,
    accreditation_date TIMESTAMP,
    business_segmentation TEXT NOT NULL CHECK (business_segmentation IN ('individual', 'chain', 'franchise')),
    is_chain_clinic BOOLEAN NOT NULL DEFAULT 0,
    city TEXT,
    state TEXT,
    region TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
    subscription_id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    recurrence_frequency TEXT DEFAULT 'monthly',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clinic_id) REFERENCES clinics(clinic_id)
);

-- Create activities table
CREATE TABLE IF NOT EXISTS activities (
    activity_id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    activity_date TIMESTAMP NOT NULL,
    module TEXT,
    analytics_domain TEXT,
    feature TEXT,
    activity_type TEXT NOT NULL CHECK (activity_type IN ('valid', 'invalid')),
    is_valid BOOLEAN NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clinic_id) REFERENCES clinics(clinic_id)
);

-- Create unified clinic model table
CREATE TABLE IF NOT EXISTS unified_clinic_model (
    -- Clinic Information
    clinic_id TEXT PRIMARY KEY,
    registration_date TIMESTAMP NOT NULL,
    trial_start_date TIMESTAMP,
    trial_end_date TIMESTAMP,
    accreditation_date TIMESTAMP,
    business_segmentation TEXT NOT NULL,
    is_chain_clinic BOOLEAN NOT NULL,
    city TEXT,
    state TEXT,
    region TEXT,
    
    -- Trial Period Information
    trial_duration_days INTEGER,
    is_trial_completed BOOLEAN NOT NULL DEFAULT 0,
    trial_status TEXT NOT NULL DEFAULT 'not_started',
    
    -- Subscription Information
    has_subscription BOOLEAN NOT NULL DEFAULT 0,
    first_subscription_date TIMESTAMP,
    current_subscription_id TEXT,
    subscription_status TEXT NOT NULL DEFAULT 'none',
    total_subscriptions INTEGER NOT NULL DEFAULT 0,
    subscription_cancellation_date TIMESTAMP,
    
    -- Conversion Metrics
    converted_to_subscription BOOLEAN NOT NULL DEFAULT 0,
    conversion_days INTEGER,
    conversion_rate_tier TEXT,
    
    -- Activity Metrics
    total_activities INTEGER NOT NULL DEFAULT 0,
    valid_activities INTEGER NOT NULL DEFAULT 0,
    activity_days INTEGER NOT NULL DEFAULT 0,
    most_used_module TEXT,
    most_used_feature TEXT,
    last_activity_date TIMESTAMP,
    
    -- Analysis Flags
    is_eligible_for_analysis BOOLEAN NOT NULL DEFAULT 1,
    is_active_clinic BOOLEAN NOT NULL DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_clinics_registration_date ON clinics(registration_date);
CREATE INDEX IF NOT EXISTS idx_clinics_business_segmentation ON clinics(business_segmentation);
CREATE INDEX IF NOT EXISTS idx_clinics_is_chain_clinic ON clinics(is_chain_clinic);

CREATE INDEX IF NOT EXISTS idx_subscriptions_clinic_id ON subscriptions(clinic_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_start_date ON subscriptions(start_date);
CREATE INDEX IF NOT EXISTS idx_subscriptions_is_active ON subscriptions(is_active);

CREATE INDEX IF NOT EXISTS idx_activities_clinic_id ON activities(clinic_id);
CREATE INDEX IF NOT EXISTS idx_activities_activity_date ON activities(activity_date);
CREATE INDEX IF NOT EXISTS idx_activities_is_valid ON activities(is_valid);

CREATE INDEX IF NOT EXISTS idx_unified_registration_date ON unified_clinic_model(registration_date);
CREATE INDEX IF NOT EXISTS idx_unified_trial_status ON unified_clinic_model(trial_status);
CREATE INDEX IF NOT EXISTS idx_unified_subscription_status ON unified_clinic_model(subscription_status);
CREATE INDEX IF NOT EXISTS idx_unified_eligible_analysis ON unified_clinic_model(is_eligible_for_analysis);
CREATE INDEX IF NOT EXISTS idx_unified_active_clinic ON unified_clinic_model(is_active_clinic);

-- Create views for common queries
CREATE VIEW IF NOT EXISTS clinic_acquisition_metrics AS
SELECT 
    strftime('%Y-%m', registration_date) as month,
    COUNT(*) as total_registrations,
    COUNT(*) FILTER (WHERE is_eligible_for_analysis) as eligible_registrations,
    COUNT(*) FILTER (WHERE trial_status = 'active') as active_trials,
    COUNT(*) FILTER (WHERE trial_status = 'completed') as completed_trials,
    COUNT(*) FILTER (WHERE has_subscription) as subscriptions,
    COUNT(*) FILTER (WHERE converted_to_subscription AND is_eligible_for_analysis) as conversions,
    ROUND(
        COUNT(*) FILTER (WHERE converted_to_subscription AND is_eligible_for_analysis) * 100.0 / 
        NULLIF(COUNT(*) FILTER (WHERE is_eligible_for_analysis), 0), 2
    ) as conversion_rate_percent
FROM unified_clinic_model
GROUP BY strftime('%Y-%m', registration_date)
ORDER BY month;

CREATE VIEW IF NOT EXISTS clinic_activity_summary AS
SELECT 
    clinic_id,
    registration_date,
    trial_status,
    subscription_status,
    total_activities,
    valid_activities,
    activity_days,
    most_used_module,
    most_used_feature,
    last_activity_date,
    is_active_clinic
FROM unified_clinic_model
WHERE is_eligible_for_analysis
ORDER BY registration_date DESC;
