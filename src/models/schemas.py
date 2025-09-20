from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum

class BusinessSegmentation(str, Enum):
    INDIVIDUAL = "individual"
    CHAIN = "chain"
    FRANCHISE = "franchise"

class ActivityType(str, Enum):
    VALID = "valid"
    INVALID = "invalid"

class ClinicBase(BaseModel):
    clinic_id: str
    registration_date: datetime
    trial_start_date: Optional[datetime] = None
    trial_end_date: Optional[datetime] = None
    accreditation_date: Optional[datetime] = None
    business_segmentation: BusinessSegmentation
    is_chain_clinic: bool
    city: Optional[str] = None
    state: Optional[str] = None
    region: Optional[str] = None

class SubscriptionBase(BaseModel):
    subscription_id: str
    clinic_id: str
    start_date: datetime
    end_date: Optional[datetime] = None
    is_active: bool
    recurrence_frequency: Optional[str] = None

class ActivityBase(BaseModel):
    activity_id: str
    clinic_id: str
    activity_date: datetime
    module: str
    analytics_domain: str
    feature: str
    activity_type: ActivityType
    is_valid: bool

class UnifiedClinicModel(BaseModel):
    # Clinic Information
    clinic_id: str
    registration_date: datetime
    trial_start_date: Optional[datetime] = None
    trial_end_date: Optional[datetime] = None
    accreditation_date: Optional[datetime] = None
    business_segmentation: BusinessSegmentation
    is_chain_clinic: bool
    city: Optional[str] = None
    state: Optional[str] = None
    region: Optional[str] = None
    
    # Trial Period Information
    trial_duration_days: Optional[int] = None
    is_trial_completed: bool = False
    trial_status: str = "not_started"  # not_started, active, completed, expired
    
    # Subscription Information
    has_subscription: bool = False
    first_subscription_date: Optional[datetime] = None
    current_subscription_id: Optional[str] = None
    subscription_status: str = "none"  # none, active, cancelled, expired
    total_subscriptions: int = 0
    subscription_cancellation_date: Optional[datetime] = None
    
    # Conversion Metrics
    converted_to_subscription: bool = False
    conversion_days: Optional[int] = None  # Days from registration to first subscription
    conversion_rate_tier: Optional[str] = None  # fast, medium, slow
    
    # Activity Metrics
    total_activities: int = 0
    valid_activities: int = 0
    activity_days: int = 0  # Days with at least one activity
    most_used_module: Optional[str] = None
    most_used_feature: Optional[str] = None
    last_activity_date: Optional[datetime] = None
    
    # Analysis Flags
    is_eligible_for_analysis: bool = True  # Excludes chain clinics
    is_active_clinic: bool = False  # Has recent activity or subscription
    
    # Timestamps
    created_at: datetime
    updated_at: datetime
