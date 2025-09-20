import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import logging
from src.utils.database import db_manager

logger = logging.getLogger(__name__)

class DataLoader:
    def __init__(self):
        self.clinics_df = None
        self.subscriptions_df = None
        self.activities_df = None
    
    def load_clinics_data(self, file_path: str) -> pd.DataFrame:
        """Load and clean clinics data"""
        try:
            df = pd.read_csv(file_path)
            
            # Convert date columns (using uppercase column names from CSV)
            date_columns = ['CLINIC_CREATED_AT', 'TRIAL_START_DATE', 'TRIAL_END_DATE', 'ACCREDITATION_APPROVED_AT']
            for col in date_columns:
                if col in df.columns:
                    df[col] = pd.to_datetime(df[col], errors='coerce')
            
            # Clean and standardize data
            if 'BUSINESS_SEGMENTATION' in df.columns:
                df['BUSINESS_SEGMENTATION'] = df['BUSINESS_SEGMENTATION'].str.lower().str.strip()
            if 'IS_CHAIN_CLINIC' in df.columns:
                df['IS_CHAIN_CLINIC'] = df['IS_CHAIN_CLINIC'].astype(bool)
            
            # Add region mapping if not present (assuming we need to add this)
            if 'REGION' not in df.columns and 'STATE' in df.columns:
                df['REGION'] = df['STATE'].map(self._get_region_mapping())
            
            self.clinics_df = df
            logger.info(f"Loaded {len(df)} clinic records")
            return df
            
        except Exception as e:
            logger.error(f"Error loading clinics data: {e}")
            raise
    
    def load_subscriptions_data(self, file_path: str) -> pd.DataFrame:
        """Load and clean subscriptions data"""
        try:
            df = pd.read_csv(file_path)
            
            # Convert date columns (using uppercase column names from CSV)
            date_columns = ['SUBSCRIPTION_START_DATE', 'SUBSCRIPTION_END_DATE']
            for col in date_columns:
                if col in df.columns:
                    df[col] = pd.to_datetime(df[col], errors='coerce')
            
            # Calculate subscription status
            df['IS_ACTIVE'] = df['SUBSCRIPTION_END_DATE'].isna()
            df['RECURRENCE_FREQUENCY'] = df.get('BILLING_INTERVAL_IN_MONTHS', 1)
            
            self.subscriptions_df = df
            logger.info(f"Loaded {len(df)} subscription records")
            return df
            
        except Exception as e:
            logger.error(f"Error loading subscriptions data: {e}")
            raise
    
    def load_activities_data(self, file_path: str) -> pd.DataFrame:
        """Load and clean activities data"""
        try:
            df = pd.read_csv(file_path)
            
            # Convert date column (using uppercase column names from CSV)
            df['ACTIVITY_AT'] = pd.to_datetime(df['ACTIVITY_AT'], errors='coerce')
            
            # Clean activity type
            if 'ACTIVITY_TYPE' in df.columns:
                df['ACTIVITY_TYPE'] = df['ACTIVITY_TYPE'].str.lower().str.strip()
            if 'IS_VALID_ACTIVITY' in df.columns:
                df['IS_VALID'] = df['IS_VALID_ACTIVITY']
            else:
                df['IS_VALID'] = df.get('ACTIVITY_TYPE', '') == 'valid'
            
            # Clean hierarchical columns
            for col in ['MODULE', 'ANALYTICS_DOMAIN', 'FEATURE']:
                if col in df.columns:
                    df[col] = df[col].str.strip()
            
            self.activities_df = df
            logger.info(f"Loaded {len(df)} activity records")
            return df
            
        except Exception as e:
            logger.error(f"Error loading activities data: {e}")
            raise
    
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
    
    def validate_data_quality(self) -> Dict[str, List[str]]:
        """Validate data quality and return issues"""
        issues = {
            'CLINICS': [],
            'SUBSCRIPTIONS': [],
            'ACTIVITIES': []
        }
        
        # Validate clinics data
        if self.clinics_df is not None:
            if self.clinics_df['CLINIC_ID'].duplicated().any():
                issues['CLINICS'].append("Duplicate clinic IDs found")
            
            if self.clinics_df['CLINIC_CREATED_AT'].isna().any():
                issues['CLINICS'].append("Missing registration dates")
            
            if self.clinics_df['BUSINESS_SEGMENTATION'].isna().any():
                issues['CLINICS'].append("Missing business segmentation data")
        
        # Validate subscriptions data
        if self.subscriptions_df is not None:
            if self.subscriptions_df['CLINIC_ID'].isna().any():
                issues['SUBSCRIPTIONS'].append("Missing clinic IDs in subscriptions")
            
            if self.subscriptions_df['SUBSCRIPTION_START_DATE'].isna().any():
                issues['SUBSCRIPTIONS'].append("Missing subscription start dates")
        
        # Validate activities data
        if self.activities_df is not None:
            if self.activities_df['CLINIC_ID'].isna().any():
                issues['ACTIVITIES'].append("Missing clinic IDs in activities")
            
            if self.activities_df['ACTIVITY_AT'].isna().any():
                issues['ACTIVITIES'].append("Missing activity dates")
        
        return issues
