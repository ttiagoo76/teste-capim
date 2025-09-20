import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import logging
from src.data_processing.data_loader import DataLoader
from src.models.schemas import UnifiedClinicModel, BusinessSegmentation

logger = logging.getLogger(__name__)

class DataIntegrator:
    def __init__(self, data_loader: DataLoader):
        self.data_loader = data_loader
        self.unified_df = None
    
    def create_unified_model(self) -> pd.DataFrame:
        """Create the unified data model combining all three sources"""
        try:
            # Start with clinics data as base
            clinics = self.data_loader.clinics_df.copy()
            subscriptions = self.data_loader.subscriptions_df.copy()
            activities = self.data_loader.activities_df.copy()
            
            # Initialize unified model with clinic data
            unified = clinics.copy()
            
            # Add trial period calculations
            unified = self._add_trial_metrics(unified)
            
            # Add subscription metrics
            unified = self._add_subscription_metrics(unified, subscriptions)
            
            # Add activity metrics
            unified = self._add_activity_metrics(unified, activities)
            
            # Add conversion metrics
            unified = self._add_conversion_metrics(unified)
            
            # Add analysis flags
            unified = self._add_analysis_flags(unified)
            
            # Add timestamps
            unified['created_at'] = datetime.now()
            unified['updated_at'] = datetime.now()
            
            # Clean and finalize
            unified = self._finalize_unified_model(unified)
            
            self.unified_df = unified
            logger.info(f"Created unified model with {len(unified)} records")
            return unified
            
        except Exception as e:
            logger.error(f"Error creating unified model: {e}")
            raise
    
    def _add_trial_metrics(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add trial period related metrics"""
        # Calculate trial duration
        df['trial_duration_days'] = None
        mask = df['trial_start_date'].notna() & df['trial_end_date'].notna()
        df.loc[mask, 'trial_duration_days'] = (
            df.loc[mask, 'trial_end_date'] - df.loc[mask, 'trial_start_date']
        ).dt.days
        
        # Determine trial status based only on trial dates, not current date
        def get_trial_status(row):
            if pd.isna(row['trial_start_date']):
                return 'not_started'
            elif pd.isna(row['trial_end_date']):
                # If no end date, consider it active (trial in progress)
                return 'active'
            else:
                # If both dates exist, it's completed
                return 'completed'
        
        df['trial_status'] = df.apply(get_trial_status, axis=1)
        df['is_trial_completed'] = df['trial_status'] == 'completed'
        
        return df
    
    def _add_subscription_metrics(self, df: pd.DataFrame, subscriptions: pd.DataFrame) -> pd.DataFrame:
        """Add subscription related metrics"""
        # Initialize subscription columns
        df['has_subscription'] = False
        df['first_subscription_date'] = None
        df['current_subscription_id'] = None
        df['subscription_status'] = 'none'
        df['total_subscriptions'] = 0
        df['subscription_cancellation_date'] = None
        
        # Process subscriptions for each clinic
        for clinic_id in df['clinic_id'].unique():
            clinic_subs = subscriptions[subscriptions['clinic_id'] == clinic_id].copy()
            
            if len(clinic_subs) > 0:
                # Sort by start date
                clinic_subs = clinic_subs.sort_values('start_date')
                
                # Basic subscription info
                df.loc[df['clinic_id'] == clinic_id, 'has_subscription'] = True
                df.loc[df['clinic_id'] == clinic_id, 'first_subscription_date'] = clinic_subs.iloc[0]['start_date']
                df.loc[df['clinic_id'] == clinic_id, 'total_subscriptions'] = len(clinic_subs)
                
                # Current subscription (most recent active or last one)
                active_subs = clinic_subs[clinic_subs['is_active']]
                if len(active_subs) > 0:
                    current_sub = active_subs.iloc[-1]
                    df.loc[df['clinic_id'] == clinic_id, 'current_subscription_id'] = current_sub['subscription_id']
                    df.loc[df['clinic_id'] == clinic_id, 'subscription_status'] = 'active'
                else:
                    # Find the most recent subscription
                    last_sub = clinic_subs.iloc[-1]
                    df.loc[df['clinic_id'] == clinic_id, 'current_subscription_id'] = last_sub['subscription_id']
                    df.loc[df['clinic_id'] == clinic_id, 'subscription_status'] = 'cancelled'
                    
                    # Find cancellation date
                    cancelled_subs = clinic_subs[clinic_subs['end_date'].notna()]
                    if len(cancelled_subs) > 0:
                        df.loc[df['clinic_id'] == clinic_id, 'subscription_cancellation_date'] = cancelled_subs.iloc[-1]['end_date']
        
        return df
    
    def _add_activity_metrics(self, df: pd.DataFrame, activities: pd.DataFrame) -> pd.DataFrame:
        """Add activity related metrics"""
        # Initialize activity columns
        df['total_activities'] = 0
        df['valid_activities'] = 0
        df['activity_days'] = 0
        df['most_used_module'] = None
        df['most_used_feature'] = None
        df['last_activity_date'] = None
        
        # Process activities for each clinic
        for clinic_id in df['clinic_id'].unique():
            clinic_activities = activities[activities['clinic_id'] == clinic_id].copy()
            
            if len(clinic_activities) > 0:
                # Basic activity counts
                df.loc[df['clinic_id'] == clinic_id, 'total_activities'] = len(clinic_activities)
                df.loc[df['clinic_id'] == clinic_id, 'valid_activities'] = len(clinic_activities[clinic_activities['is_valid']])
                
                # Activity days (unique days with activity)
                df.loc[df['clinic_id'] == clinic_id, 'activity_days'] = clinic_activities['activity_date'].dt.date.nunique()
                
                # Most used module and feature
                if 'module' in clinic_activities.columns:
                    most_used_module = clinic_activities['module'].value_counts().index[0]
                    df.loc[df['clinic_id'] == clinic_id, 'most_used_module'] = most_used_module
                
                if 'feature' in clinic_activities.columns:
                    most_used_feature = clinic_activities['feature'].value_counts().index[0]
                    df.loc[df['clinic_id'] == clinic_id, 'most_used_feature'] = most_used_feature
                
                # Last activity date
                df.loc[df['clinic_id'] == clinic_id, 'last_activity_date'] = clinic_activities['activity_date'].max()
        
        return df
    
    def _add_conversion_metrics(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add conversion related metrics"""
        # Initialize conversion columns
        df['converted_to_subscription'] = df['has_subscription']
        df['conversion_days'] = None
        df['conversion_rate_tier'] = None
        
        # Calculate conversion days (registration to first subscription)
        mask = df['converted_to_subscription'] & df['first_subscription_date'].notna()
        df.loc[mask, 'conversion_days'] = (
            df.loc[mask, 'first_subscription_date'] - df.loc[mask, 'registration_date']
        ).dt.days
        
        # Categorize conversion speed
        def get_conversion_tier(days):
            if pd.isna(days):
                return None
            elif days <= 7:
                return 'fast'
            elif days <= 30:
                return 'medium'
            else:
                return 'slow'
        
        df['conversion_rate_tier'] = df['conversion_days'].apply(get_conversion_tier)
        
        return df
    
    def _add_analysis_flags(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add analysis flags"""
        # Exclude chain clinics from analysis
        df['is_eligible_for_analysis'] = ~df['is_chain_clinic']
        
        # Determine if clinic is active (has recent activity or active subscription)
        current_date = datetime(2023, 10, 18)
        recent_threshold = current_date - timedelta(days=30)
        
        df['is_active_clinic'] = (
            (df['subscription_status'] == 'active') |
            (df['last_activity_date'] >= recent_threshold)
        )
        
        return df
    
    def _finalize_unified_model(self, df: pd.DataFrame) -> pd.DataFrame:
        """Finalize the unified model with proper data types and cleaning"""
        # Ensure proper data types
        df['is_chain_clinic'] = df['is_chain_clinic'].astype(bool)
        df['is_trial_completed'] = df['is_trial_completed'].astype(bool)
        df['has_subscription'] = df['has_subscription'].astype(bool)
        df['converted_to_subscription'] = df['converted_to_subscription'].astype(bool)
        df['is_eligible_for_analysis'] = df['is_eligible_for_analysis'].astype(bool)
        df['is_active_clinic'] = df['is_active_clinic'].astype(bool)
        
        # Convert numeric columns
        numeric_columns = ['trial_duration_days', 'total_subscriptions', 'total_activities', 
                          'valid_activities', 'activity_days', 'conversion_days']
        for col in numeric_columns:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce').astype('Int64')
        
        # Sort by registration date
        df = df.sort_values('registration_date')
        
        return df
    
    def get_analysis_summary(self) -> Dict:
        """Get summary statistics for the unified model"""
        if self.unified_df is None:
            return {}
        
        df = self.unified_df
        
        summary = {
            'total_clinics': len(df),
            'eligible_for_analysis': len(df[df['is_eligible_for_analysis']]),
            'chain_clinics_excluded': len(df[df['is_chain_clinic']]),
            'trial_stats': {
                'not_started': len(df[df['trial_status'] == 'not_started']),
                'active': len(df[df['trial_status'] == 'active']),
                'completed': len(df[df['trial_status'] == 'completed'])
            },
            'SUBSCRIPTION_STATS': {
                'has_subscription': len(df[df['has_subscription']]),
                'active_subscriptions': len(df[df['subscription_status'] == 'active']),
                'conversion_rate': len(df[df['converted_to_subscription']]) / len(df[df['is_eligible_for_analysis']]) if len(df[df['is_eligible_for_analysis']]) > 0 else 0
            },
            'activity_stats': {
                'clinics_with_activity': len(df[df['total_activities'] > 0]),
                'avg_activities_per_clinic': df['total_activities'].mean(),
                'avg_valid_activities_per_clinic': df['valid_activities'].mean()
            }
        }
        
        return summary
