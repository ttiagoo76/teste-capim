import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import logging
from src.data_processing.data_loader import DataLoader
from src.models.schemas import UnifiedClinicModel, BusinessSegmentation

logger = logging.getLogger(__name__)

class DataIntegratorUpdated:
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
            
            # Map CSV columns to unified model columns
            unified = self._map_clinics_to_unified(clinics)
            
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
    
    def _map_clinics_to_unified(self, clinics_df: pd.DataFrame) -> pd.DataFrame:
        """Map clinics CSV columns to unified model structure"""
        unified = pd.DataFrame()
        
        # Map basic clinic information
        unified['clinic_id'] = clinics_df['CLINIC_ID']
        unified['registration_date'] = clinics_df['CLINIC_CREATED_AT']
        unified['trial_start_date'] = clinics_df['TRIAL_START_DATE'] if 'TRIAL_START_DATE' in clinics_df.columns else None
        unified['trial_end_date'] = clinics_df['TRIAL_END_DATE'] if 'TRIAL_END_DATE' in clinics_df.columns else None
        unified['accreditation_date'] = clinics_df['ACCREDITATION_APPROVED_AT'] if 'ACCREDITATION_APPROVED_AT' in clinics_df.columns else None
        
        # Map business segmentation
        unified['business_segmentation'] = clinics_df['BUSINESS_SEGMENTATION'].str.lower()
        unified['is_chain_clinic'] = clinics_df['IS_CHAIN_CLINIC']
        
        # Add geographic information - check for state data in clinics
        unified['city'] = clinics_df.get('CITY', None)
        unified['state'] = clinics_df.get('STATE', None)
        
        # Map region from state if available, otherwise use business segmentation
        if unified['state'].notna().any():
            unified['region'] = unified['state'].map(self._get_region_mapping())
        else:
            # Use business segmentation to create meaningful regions
            unified['region'] = unified['business_segmentation'].map(self._get_business_region_mapping())
        
        return unified
    
    def _add_trial_metrics(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add trial period related metrics"""
        # Calculate trial duration
        df['trial_duration_days'] = None
        mask = df['trial_start_date'].notna() & df['trial_end_date'].notna()
        
        # Ensure both columns are datetime objects
        trial_end_dates = pd.to_datetime(df.loc[mask, 'trial_end_date'])
        trial_start_dates = pd.to_datetime(df.loc[mask, 'trial_start_date'])
        
        df.loc[mask, 'trial_duration_days'] = (trial_end_dates - trial_start_dates).dt.days
        
        # Determine trial status based on trial duration and dates
        def get_trial_status(row):
            if pd.isna(row['trial_start_date']):
                return 'not_started'
            elif pd.isna(row['trial_end_date']):
                # If no end date, consider it active (trial in progress)
                return 'active'
            else:
                # Calculate trial duration
                trial_start = pd.to_datetime(row['trial_start_date'])
                trial_end = pd.to_datetime(row['trial_end_date'])
                duration = (trial_end - trial_start).days
                
                # If trial duration is 0 or very short, consider it not started
                if duration <= 0:
                    return 'not_started'
                # If trial duration is very long (more than 30 days), consider it active
                elif duration > 30:
                    return 'active'
                # Otherwise, it's completed
                else:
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
            clinic_subs = subscriptions[subscriptions['CLINIC_ID'] == clinic_id].copy()
            
            if len(clinic_subs) > 0:
                # Filter out rows with missing subscription start dates
                clinic_subs = clinic_subs.dropna(subset=['SUBSCRIPTION_START_DATE'])
                
                if len(clinic_subs) > 0:
                    # Sort by start date
                    clinic_subs = clinic_subs.sort_values('SUBSCRIPTION_START_DATE')
                    
                    # Basic subscription info
                    df.loc[df['clinic_id'] == clinic_id, 'has_subscription'] = True
                    df.loc[df['clinic_id'] == clinic_id, 'first_subscription_date'] = clinic_subs.iloc[0]['SUBSCRIPTION_START_DATE']
                    df.loc[df['clinic_id'] == clinic_id, 'total_subscriptions'] = len(clinic_subs)
                
                    # Current subscription (most recent active or last one)
                    # Check if IS_ACTIVE column exists, otherwise use SUBSCRIPTION_STATUS
                    if 'IS_ACTIVE' in clinic_subs.columns:
                        active_subs = clinic_subs[clinic_subs['IS_ACTIVE']]
                    else:
                        # Use SUBSCRIPTION_STATUS to determine active subscriptions
                        active_subs = clinic_subs[clinic_subs['SUBSCRIPTION_STATUS'] == 'active']
                    
                    if len(active_subs) > 0:
                        current_sub = active_subs.iloc[-1]
                        df.loc[df['clinic_id'] == clinic_id, 'current_subscription_id'] = current_sub['STRIPE_SUBSCRIPTION_ID']
                        df.loc[df['clinic_id'] == clinic_id, 'subscription_status'] = 'active'
                    else:
                        # Find the most recent subscription
                        last_sub = clinic_subs.iloc[-1]
                        df.loc[df['clinic_id'] == clinic_id, 'current_subscription_id'] = last_sub['STRIPE_SUBSCRIPTION_ID']
                        df.loc[df['clinic_id'] == clinic_id, 'subscription_status'] = 'cancelled'
                        
                        # Find cancellation date
                        cancelled_subs = clinic_subs[clinic_subs['SUBSCRIPTION_END_DATE'].notna()]
                        if len(cancelled_subs) > 0:
                            df.loc[df['clinic_id'] == clinic_id, 'subscription_cancellation_date'] = cancelled_subs.iloc[-1]['SUBSCRIPTION_END_DATE']
        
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
            clinic_activities = activities[activities['CLINIC_ID'] == clinic_id].copy()
            
            if len(clinic_activities) > 0:
                # Basic activity counts
                df.loc[df['clinic_id'] == clinic_id, 'total_activities'] = len(clinic_activities)
                
                # Valid activities (check if IS_VALID_ACTIVITY column exists)
                if 'IS_VALID_ACTIVITY' in clinic_activities.columns:
                    df.loc[df['clinic_id'] == clinic_id, 'valid_activities'] = len(clinic_activities[clinic_activities['IS_VALID_ACTIVITY']])
                else:
                    # If no IS_VALID_ACTIVITY column, assume all activities are valid
                    df.loc[df['clinic_id'] == clinic_id, 'valid_activities'] = len(clinic_activities)
                
                # Activity days (unique days with activity)
                # Ensure ACTIVITY_AT is datetime
                activity_dates = pd.to_datetime(clinic_activities['ACTIVITY_AT'], errors='coerce')
                df.loc[df['clinic_id'] == clinic_id, 'activity_days'] = activity_dates.dt.date.nunique()
                
                # Most used module and feature
                if 'MODULE' in clinic_activities.columns:
                    most_used_module = clinic_activities['MODULE'].value_counts().index[0]
                    df.loc[df['clinic_id'] == clinic_id, 'most_used_module'] = most_used_module
                
                if 'FEATURE' in clinic_activities.columns:
                    most_used_feature = clinic_activities['FEATURE'].value_counts().index[0]
                    df.loc[df['clinic_id'] == clinic_id, 'most_used_feature'] = most_used_feature
                
                # Last activity date
                df.loc[df['clinic_id'] == clinic_id, 'last_activity_date'] = activity_dates.max()
        
        return df
    
    def _add_conversion_metrics(self, df: pd.DataFrame) -> pd.DataFrame:
        """Add conversion related metrics"""
        # Initialize conversion columns
        df['converted_to_subscription'] = df['has_subscription']
        df['conversion_days'] = None
        df['conversion_rate_tier'] = None
        
        # Calculate conversion days (registration to first subscription)
        mask = df['converted_to_subscription'] & df['first_subscription_date'].notna()
        
        # Ensure both columns are datetime objects
        first_sub_dates = pd.to_datetime(df.loc[mask, 'first_subscription_date'])
        reg_dates = pd.to_datetime(df.loc[mask, 'registration_date'])
        
        df.loc[mask, 'conversion_days'] = (first_sub_dates - reg_dates).dt.days
        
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
        
        # Ensure last_activity_date is datetime for comparison
        last_activity_dates = pd.to_datetime(df['last_activity_date'], errors='coerce')
        
        df['is_active_clinic'] = (
            (df['subscription_status'] == 'active') |
            (last_activity_dates >= recent_threshold)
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
        
        # Validate data quality
        self._validate_unified_model(df)
        
        return df
    
    def _validate_unified_model(self, df: pd.DataFrame) -> None:
        """Validate the unified model data quality"""
        validation_issues = []
        
        # Check for required fields
        required_fields = ['clinic_id', 'registration_date', 'business_segmentation', 'is_chain_clinic']
        for field in required_fields:
            if field not in df.columns:
                validation_issues.append(f"Missing required field: {field}")
            elif df[field].isna().any():
                validation_issues.append(f"Missing values in required field: {field}")
        
        # Check for duplicate clinic IDs
        if df['clinic_id'].duplicated().any():
            validation_issues.append("Duplicate clinic IDs found")
        
        # Check for invalid trial durations
        invalid_trial_durations = df[
            (df['trial_duration_days'] < 0) | 
            (df['trial_duration_days'] > 365)
        ]
        if len(invalid_trial_durations) > 0:
            validation_issues.append(f"Invalid trial durations found: {len(invalid_trial_durations)} records")
        
        # Check for invalid conversion days
        invalid_conversion_days = df[
            (df['conversion_days'] < 0) | 
            (df['conversion_days'] > 365)
        ]
        if len(invalid_conversion_days) > 0:
            validation_issues.append(f"Invalid conversion days found: {len(invalid_conversion_days)} records")
        
        # Check business logic consistency
        inconsistent_conversions = df[
            (df['converted_to_subscription'] == True) & 
            (df['has_subscription'] == False)
        ]
        if len(inconsistent_conversions) > 0:
            validation_issues.append(f"Inconsistent conversion data: {len(inconsistent_conversions)} records")
        
        # Log validation issues
        if validation_issues:
            logger.warning("Data validation issues found:")
            for issue in validation_issues:
                logger.warning(f"  - {issue}")
        else:
            logger.info("Data validation passed successfully")
    
    def _get_region_mapping(self) -> Dict[str, str]:
        """Map Brazilian states to regions"""
        return {
            'AC': 'Norte', 'AL': 'Nordeste', 'AP': 'Norte', 'AM': 'Norte', 'BA': 'Nordeste',
            'CE': 'Nordeste', 'DF': 'Centro-Oeste', 'ES': 'Sudeste', 'GO': 'Centro-Oeste',
            'MA': 'Nordeste', 'MT': 'Centro-Oeste', 'MS': 'Centro-Oeste', 'MG': 'Sudeste',
            'PA': 'Norte', 'PB': 'Nordeste', 'PR': 'Sul', 'PE': 'Nordeste', 'PI': 'Nordeste',
            'RJ': 'Sudeste', 'RN': 'Nordeste', 'RS': 'Sul', 'RO': 'Norte', 'RR': 'Norte',
            'SC': 'Sul', 'SP': 'Sudeste', 'SE': 'Nordeste', 'TO': 'Norte'
        }
    
    def _get_business_region_mapping(self) -> Dict[str, str]:
        """Map business segmentation to regions for analysis"""
        return {
            'independente': 'Independente',
            'rede homologada': 'Rede Homologada', 
            'independente - legado': 'Independente - Legado'
        }
    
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
    
    def get_cohort_analysis(self) -> Dict:
        """Get cohort analysis for conversion tracking"""
        if self.unified_df is None:
            return {}
        
        df = self.unified_df[self.unified_df['is_eligible_for_analysis']].copy()
        
        # Ensure date columns are datetime
        df['registration_date'] = pd.to_datetime(df['registration_date'], errors='coerce')
        df['first_subscription_date'] = pd.to_datetime(df['first_subscription_date'], errors='coerce')
        
        # Create registration cohorts (monthly)
        df['registration_cohort'] = df['registration_date'].dt.to_period('M')
        df['conversion_cohort'] = df['first_subscription_date'].dt.to_period('M')
        
        # Calculate cohort metrics
        cohort_data = []
        for cohort in df['registration_cohort'].unique():
            if pd.isna(cohort):
                continue
                
            cohort_clinics = df[df['registration_cohort'] == cohort]
            total_registrations = len(cohort_clinics)
            conversions = len(cohort_clinics[cohort_clinics['converted_to_subscription']])
            conversion_rate = conversions / total_registrations if total_registrations > 0 else 0
            
            # Calculate time to conversion for this cohort
            converted_clinics = cohort_clinics[cohort_clinics['converted_to_subscription']]
            avg_conversion_days = converted_clinics['conversion_days'].mean() if len(converted_clinics) > 0 else None
            
            cohort_data.append({
                'cohort': str(cohort),
                'total_registrations': total_registrations,
                'conversions': conversions,
                'conversion_rate': conversion_rate,
                'avg_conversion_days': avg_conversion_days
            })
        
        return {
            'cohorts': cohort_data,
            'total_cohorts': len(cohort_data)
        }
    
    def get_churn_analysis(self) -> Dict:
        """Get churn analysis for cancelled subscriptions"""
        if self.unified_df is None:
            return {}
        
        # Focus on clinics with subscriptions
        subscribed_clinics = self.unified_df[
            (self.unified_df['is_eligible_for_analysis']) & 
            (self.unified_df['has_subscription'])
        ].copy()
        
        if len(subscribed_clinics) == 0:
            return {'error': 'No subscription data available'}
        
        # Calculate churn metrics
        total_subscriptions = len(subscribed_clinics)
        cancelled_subscriptions = len(subscribed_clinics[subscribed_clinics['subscription_status'] == 'cancelled'])
        active_subscriptions = len(subscribed_clinics[subscribed_clinics['subscription_status'] == 'active'])
        
        churn_rate = cancelled_subscriptions / total_subscriptions if total_subscriptions > 0 else 0
        
        # Calculate average subscription duration for cancelled subscriptions
        cancelled_with_dates = subscribed_clinics[
            (subscribed_clinics['subscription_status'] == 'cancelled') & 
            (subscribed_clinics['subscription_cancellation_date'].notna())
        ]
        
        if len(cancelled_with_dates) > 0:
            # Calculate days from first subscription to cancellation
            cancelled_with_dates = cancelled_with_dates.copy()
            cancelled_with_dates['subscription_duration_days'] = (
                pd.to_datetime(cancelled_with_dates['subscription_cancellation_date']) - 
                pd.to_datetime(cancelled_with_dates['first_subscription_date'])
            ).dt.days
            
            avg_subscription_duration = cancelled_with_dates['subscription_duration_days'].mean()
        else:
            avg_subscription_duration = None
        
        return {
            'total_subscriptions': total_subscriptions,
            'cancelled_subscriptions': cancelled_subscriptions,
            'active_subscriptions': active_subscriptions,
            'churn_rate': churn_rate,
            'avg_subscription_duration_days': avg_subscription_duration
        }
    
    def get_predictive_metrics(self) -> Dict:
        """Get predictive metrics for trial success probability"""
        if self.unified_df is None:
            return {}
        
        df = self.unified_df[self.unified_df['is_eligible_for_analysis']].copy()
        
        # Ensure date columns are datetime
        df['registration_date'] = pd.to_datetime(df['registration_date'], errors='coerce')
        df['first_subscription_date'] = pd.to_datetime(df['first_subscription_date'], errors='coerce')
        df['accreditation_date'] = pd.to_datetime(df['accreditation_date'], errors='coerce')
        
        # Feature engineering for prediction
        df['has_activities'] = df['total_activities'] > 0
        df['high_activity'] = df['total_activities'] > df['total_activities'].quantile(0.75)
        df['trial_duration_normalized'] = df['trial_duration_days'] / 7  # Normalize to weeks
        
        # Calculate conversion probability factors
        conversion_factors = {}
        
        # Activity-based factors
        activity_conversion = df.groupby('has_activities')['converted_to_subscription'].agg(['count', 'sum', 'mean'])
        conversion_factors['activity_impact'] = {
            'no_activities': {
                'total': int(activity_conversion.loc[False, 'count']),
                'conversions': int(activity_conversion.loc[False, 'sum']),
                'conversion_rate': float(activity_conversion.loc[False, 'mean'])
            },
            'with_activities': {
                'total': int(activity_conversion.loc[True, 'count']),
                'conversions': int(activity_conversion.loc[True, 'sum']),
                'conversion_rate': float(activity_conversion.loc[True, 'mean'])
            }
        }
        
        # Trial duration factors
        trial_duration_bins = pd.cut(df['trial_duration_days'], bins=[0, 3, 7, 14, 30, float('inf')], 
                                   labels=['0-3 days', '4-7 days', '8-14 days', '15-30 days', '30+ days'])
        duration_conversion = df.groupby(trial_duration_bins)['converted_to_subscription'].agg(['count', 'sum', 'mean'])
        conversion_factors['trial_duration_impact'] = {}
        
        for duration in duration_conversion.index:
            if pd.notna(duration):
                conversion_factors['trial_duration_impact'][duration] = {
                    'total': int(duration_conversion.loc[duration, 'count']),
                    'conversions': int(duration_conversion.loc[duration, 'sum']),
                    'conversion_rate': float(duration_conversion.loc[duration, 'mean'])
                }
        
        # Business segmentation factors
        seg_conversion = df.groupby('business_segmentation')['converted_to_subscription'].agg(['count', 'sum', 'mean'])
        conversion_factors['business_segmentation_impact'] = {}
        
        for seg in seg_conversion.index:
            conversion_factors['business_segmentation_impact'][seg] = {
                'total': int(seg_conversion.loc[seg, 'count']),
                'conversions': int(seg_conversion.loc[seg, 'sum']),
                'conversion_rate': float(seg_conversion.loc[seg, 'mean'])
            }
        
        # Calculate success probability score
        # Simple scoring model based on key factors
        df['success_score'] = 0
        
        # Activity factor (40% weight)
        df.loc[df['has_activities'], 'success_score'] += 40
        df.loc[df['high_activity'], 'success_score'] += 20
        
        # Trial duration factor (30% weight)
        df.loc[df['trial_duration_days'] >= 7, 'success_score'] += 30
        df.loc[df['trial_duration_days'] >= 14, 'success_score'] += 10
        
        # Business segmentation factor (20% weight)
        df.loc[df['business_segmentation'] == 'independente', 'success_score'] += 20
        
        # Accreditation factor (10% weight)
        df.loc[df['accreditation_date'].notna(), 'success_score'] += 10
        
        # Calculate probability tiers
        df['success_probability_tier'] = pd.cut(df['success_score'], 
                                              bins=[0, 30, 60, 80, 100], 
                                              labels=['Low', 'Medium', 'High', 'Very High'])
        
        # Success probability distribution
        probability_distribution = df['success_probability_tier'].value_counts().to_dict()
        
        # High-probability clinics (not yet converted)
        high_prob_unconverted = df[
            (df['success_probability_tier'].isin(['High', 'Very High'])) & 
            (~df['converted_to_subscription'])
        ]
        
        return {
            'conversion_factors': conversion_factors,
            'success_probability_distribution': probability_distribution,
            'high_probability_unconverted': len(high_prob_unconverted),
            'avg_success_score': float(df['success_score'].mean()),
            'success_score_correlation': float(df[['success_score', 'converted_to_subscription']].corr().iloc[0, 1])
        }
