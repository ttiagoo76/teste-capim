from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import pandas as pd
from datetime import datetime, timedelta
import json
import sys
import os

# Add the parent directory to the Python path so we can import from src
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))

from src.utils.database import db_manager
from src.models.schemas import UnifiedClinicModel

app = FastAPI(title="Capim Analytics API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for local development
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Capim Analytics API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now()}

@app.get("/api/summary")
async def get_summary():
    """Get overall summary statistics"""
    try:
        # Query the unified model for summary stats
        query = """
        SELECT 
            COUNT(*) as total_clinics,
            COUNT(CASE WHEN is_eligible_for_analysis = 1 THEN 1 END) as eligible_for_analysis,
            COUNT(CASE WHEN is_chain_clinic = 1 THEN 1 END) as chain_clinics_excluded,
            COUNT(CASE WHEN trial_status = 'not_started' THEN 1 END) as trial_not_started,
            COUNT(CASE WHEN trial_status = 'active' THEN 1 END) as trial_active,
            COUNT(CASE WHEN trial_status = 'completed' THEN 1 END) as trial_completed,
            COUNT(CASE WHEN has_subscription = 1 THEN 1 END) as has_subscription,
            COUNT(CASE WHEN subscription_status = 'active' THEN 1 END) as active_subscriptions,
            COUNT(CASE WHEN converted_to_subscription = 1 AND is_eligible_for_analysis = 1 THEN 1 END) as conversions,
            AVG(total_activities) as avg_activities,
            AVG(valid_activities) as avg_valid_activities,
            COUNT(CASE WHEN total_activities > 0 THEN 1 END) as clinics_with_activity
        FROM unified_clinic_model
        """
        
        result = db_manager.execute_query(query)
        row = result.iloc[0]
        
        conversion_rate = 0
        if row['eligible_for_analysis'] > 0:
            conversion_rate = row['conversions'] / row['eligible_for_analysis']
        
        summary = {
            "total_clinicas": int(row['total_clinics']) if pd.notna(row['total_clinics']) else 0,
            "elegiveis_para_analise": int(row['eligible_for_analysis']) if pd.notna(row['eligible_for_analysis']) else 0,
            "clinicas_rede_excluidas": int(row['chain_clinics_excluded']) if pd.notna(row['chain_clinics_excluded']) else 0,
            "estatisticas_teste": {
                "nao_iniciados": int(row['trial_not_started']) if pd.notna(row['trial_not_started']) else 0,
                "ativos": int(row['trial_active']) if pd.notna(row['trial_active']) else 0,
                "concluidos": int(row['trial_completed']) if pd.notna(row['trial_completed']) else 0
            },
            "estatisticas_assinatura": {
                "tem_assinatura": int(row['has_subscription']) if pd.notna(row['has_subscription']) else 0,
                "assinaturas_ativas": int(row['active_subscriptions']) if pd.notna(row['active_subscriptions']) else 0,
                "taxa_conversao": float(conversion_rate) if conversion_rate else 0.0
            },
            "estatisticas_atividade": {
                "clinicas_com_atividade": int(row['clinics_with_activity']) if pd.notna(row['clinics_with_activity']) else 0,
                "media_atividades_por_clinica": float(row['avg_activities']) if pd.notna(row['avg_activities']) else 0.0,
                "media_atividades_validas_por_clinica": float(row['avg_valid_activities']) if pd.notna(row['avg_valid_activities']) else 0.0
            }
        }
        
        return summary
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching summary: {str(e)}")

@app.get("/api/metrics/monthly")
async def get_monthly_metrics():
    """Get monthly acquisition metrics"""
    try:
        query = """
        SELECT 
            strftime('%Y-%m', registration_date) as month,
            COUNT(*) as registrations,
            COUNT(CASE WHEN converted_to_subscription = 1 AND is_eligible_for_analysis = 1 THEN 1 END) as conversions,
            ROUND(
                CAST(COUNT(CASE WHEN converted_to_subscription = 1 AND is_eligible_for_analysis = 1 THEN 1 END) AS REAL) / 
                NULLIF(COUNT(CASE WHEN is_eligible_for_analysis = 1 THEN 1 END), 0) * 100, 2
            ) as conversion_rate_percent
        FROM unified_clinic_model
        WHERE registration_date >= '2023-08-01' AND registration_date < '2023-10-01'
        GROUP BY strftime('%Y-%m', registration_date)
        ORDER BY month
        """
        
        result = db_manager.execute_query(query)
        
        # Convert to list of dicts for JSON serialization
        metrics = []
        for _, row in result.iterrows():
            metrics.append({
                "mes": row['month'],
                "registros": int(row['registrations']),
                "conversoes": int(row['conversions']),
                "taxa_conversao": float(row['conversion_rate_percent'] / 100) if row['conversion_rate_percent'] else 0
            })
        
        return metrics
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching monthly metrics: {str(e)}")

@app.get("/api/metrics/regional")
async def get_regional_metrics():
    """Get regional performance metrics"""
    try:
        query = """
        SELECT 
            region,
            COUNT(*) as registrations,
            COUNT(CASE WHEN converted_to_subscription = 1 AND is_eligible_for_analysis = 1 THEN 1 END) as conversions,
            ROUND(
                CAST(COUNT(CASE WHEN converted_to_subscription = 1 AND is_eligible_for_analysis = 1 THEN 1 END) AS REAL) / 
                NULLIF(COUNT(CASE WHEN is_eligible_for_analysis = 1 THEN 1 END), 0), 3
            ) as conversion_rate
        FROM unified_clinic_model
        WHERE is_eligible_for_analysis = 1
        GROUP BY region
        ORDER BY conversion_rate DESC
        """
        
        result = db_manager.execute_query(query)
        
        metrics = []
        for _, row in result.iterrows():
            metrics.append({
                "regiao": row['region'],
                "registros": int(row['registrations']),
                "conversoes": int(row['conversions']),
                "taxa_conversao": float(row['conversion_rate']) if row['conversion_rate'] else 0
            })
        
        return metrics
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching regional metrics: {str(e)}")

@app.get("/api/clinics")
async def get_clinics(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    trial_status: Optional[str] = None,
    subscription_status: Optional[str] = None
):
    """Get paginated list of clinics with optional filtering"""
    try:
        # Build WHERE clause
        where_conditions = ["is_eligible_for_analysis = 1"]
        params = {}
        
        param_values = []
        
        if search:
            where_conditions.append("(clinic_id LIKE ? OR city LIKE ?)")
            param_values.extend([f"%{search}%", f"%{search}%"])
        
        if trial_status:
            where_conditions.append("trial_status = ?")
            param_values.append(trial_status)
        
        if subscription_status:
            where_conditions.append("subscription_status = ?")
            param_values.append(subscription_status)
        
        where_clause = " AND ".join(where_conditions)
        
        query = f"""
        SELECT 
            clinic_id,
            registration_date,
            trial_status,
            subscription_status,
            total_activities,
            valid_activities,
            conversion_days,
            city,
            state,
            region,
            is_active_clinic
        FROM unified_clinic_model
        WHERE {where_clause}
        ORDER BY registration_date DESC
        LIMIT ? OFFSET ?
        """
        
        param_values.extend([limit, skip])
        
        result = db_manager.execute_query(query, tuple(param_values))
        
        # Convert to list of dicts
        clinics = []
        for _, row in result.iterrows():
            # Handle date formatting - check if it's already a string or needs conversion
            registration_date = row['registration_date']
            if hasattr(registration_date, 'isoformat'):
                registration_date = registration_date.isoformat()
            elif pd.notna(registration_date):
                registration_date = str(registration_date)
            else:
                registration_date = None
                
            clinics.append({
                "id_clinica": row['clinic_id'],
                "data_registro": registration_date,
                "status_teste": row['trial_status'],
                "status_assinatura": row['subscription_status'],
                "total_atividades": int(row['total_activities']),
                "atividades_validas": int(row['valid_activities']),
                "dias_conversao": int(row['conversion_days']) if pd.notna(row['conversion_days']) else None,
                "cidade": row['city'],
                "estado": row['state'],
                "regiao": row['region'],
                "clinica_ativa": bool(row['is_active_clinic'])
            })
        
        return {
            "clinics": clinics,
            "total": len(clinics),
            "skip": skip,
            "limit": limit
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching clinics: {str(e)}")

@app.get("/api/analytics/conversion-trend")
async def get_conversion_trend():
    """Get conversion trend data for analytics"""
    try:
        query = """
        SELECT 
            strftime('%Y-%m', registration_date) as month,
            COUNT(*) as registrations,
            COUNT(CASE WHEN converted_to_subscription = 1 AND is_eligible_for_analysis = 1 THEN 1 END) as conversions,
            ROUND(
                CAST(COUNT(CASE WHEN converted_to_subscription = 1 AND is_eligible_for_analysis = 1 THEN 1 END) AS REAL) / 
                NULLIF(COUNT(CASE WHEN is_eligible_for_analysis = 1 THEN 1 END), 0), 3
            ) as conversion_rate
        FROM unified_clinic_model
        WHERE registration_date >= '2023-08-01' AND registration_date < '2023-10-01'
        GROUP BY strftime('%Y-%m', registration_date)
        ORDER BY month
        """
        
        result = db_manager.execute_query(query)
        
        trend_data = []
        for _, row in result.iterrows():
            trend_data.append({
                "mes": row['month'],
                "registros": int(row['registrations']),
                "conversoes": int(row['conversions']),
                "taxa_conversao": float(row['conversion_rate']) if row['conversion_rate'] else 0
            })
        
        return trend_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching conversion trend: {str(e)}")

@app.get("/api/analytics/cohort")
async def get_cohort_analysis():
    """Get cohort analysis for conversion tracking"""
    try:
        from src.data_processing.data_integrator_updated import DataIntegratorUpdated
        from src.data_processing.data_loader import DataLoader
        
        # Load data and create integrator
        data_loader = DataLoader()
        data_loader.load_clinics_data("data/clinics.csv")
        data_loader.load_subscriptions_data("data/subscriptions.csv")
        data_loader.load_activities_data("data/activities.csv")
        
        integrator = DataIntegratorUpdated(data_loader)
        integrator.create_unified_model()
        
        cohort_analysis = integrator.get_cohort_analysis()
        
        # Convert to Portuguese field names
        if 'cohorts' in cohort_analysis:
            for cohort in cohort_analysis['cohorts']:
                cohort['coorte'] = cohort.pop('cohort')
                cohort['total_registros'] = cohort.pop('total_registrations')
                cohort['conversoes'] = cohort.pop('conversions')
                cohort['taxa_conversao'] = cohort.pop('conversion_rate')
                cohort['dias_medio_conversao'] = cohort.pop('avg_conversion_days')
        
        if 'total_cohorts' in cohort_analysis:
            cohort_analysis['total_coortes'] = cohort_analysis.pop('total_cohorts')
        
        return cohort_analysis
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching cohort analysis: {str(e)}")

@app.get("/api/analytics/churn")
async def get_churn_analysis():
    """Get churn analysis for cancelled subscriptions"""
    try:
        # Direct database query for churn analysis
        query = """
        SELECT 
            COUNT(*) as total_subscriptions,
            COUNT(CASE WHEN subscription_status = 'cancelled' THEN 1 END) as cancelled_subscriptions,
            COUNT(CASE WHEN subscription_status = 'active' THEN 1 END) as active_subscriptions
        FROM unified_clinic_model 
        WHERE is_eligible_for_analysis = 1 AND has_subscription = 1
        """
        
        result = db_manager.execute_query(query)
        
        if len(result) == 0:
            return {'error': 'No subscription data available'}
        
        row = result.iloc[0]
        total_subscriptions = int(row['total_subscriptions'])
        cancelled_subscriptions = int(row['cancelled_subscriptions'])
        active_subscriptions = int(row['active_subscriptions'])
        
        churn_rate = cancelled_subscriptions / total_subscriptions if total_subscriptions > 0 else 0
        
        return {
            'total_assinaturas': total_subscriptions,
            'assinaturas_canceladas': cancelled_subscriptions,
            'assinaturas_ativas': active_subscriptions,
            'taxa_churn': churn_rate
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching churn analysis: {str(e)}")

@app.get("/api/analytics/predictive")
async def get_predictive_metrics():
    """Get predictive metrics for trial success probability"""
    try:
        from src.data_processing.data_integrator_updated import DataIntegratorUpdated
        from src.data_processing.data_loader import DataLoader
        
        # Load data and create integrator
        data_loader = DataLoader()
        data_loader.load_clinics_data("data/clinics.csv")
        data_loader.load_subscriptions_data("data/subscriptions.csv")
        data_loader.load_activities_data("data/activities.csv")
        
        integrator = DataIntegratorUpdated(data_loader)
        integrator.create_unified_model()
        
        predictive_metrics = integrator.get_predictive_metrics()
        
        # Convert to Portuguese field names
        if 'conversion_factors' in predictive_metrics:
            # Activity impact
            if 'activity_impact' in predictive_metrics['conversion_factors']:
                activity = predictive_metrics['conversion_factors']['activity_impact']
                activity['sem_atividades'] = activity.pop('no_activities')
                activity['com_atividades'] = activity.pop('with_activities')
            
            # Trial duration impact
            if 'trial_duration_impact' in predictive_metrics['conversion_factors']:
                duration = predictive_metrics['conversion_factors']['trial_duration_impact']
                # Keep duration labels as they are descriptive
            
            # Business segmentation impact
            if 'business_segmentation_impact' in predictive_metrics['conversion_factors']:
                seg = predictive_metrics['conversion_factors']['business_segmentation_impact']
                # Keep segmentation labels as they are descriptive
        
        # Convert main field names
        if 'success_probability_distribution' in predictive_metrics:
            predictive_metrics['distribuicao_probabilidade_sucesso'] = predictive_metrics.pop('success_probability_distribution')
        
        if 'high_probability_unconverted' in predictive_metrics:
            predictive_metrics['alta_probabilidade_nao_convertidas'] = predictive_metrics.pop('high_probability_unconverted')
        
        if 'avg_success_score' in predictive_metrics:
            predictive_metrics['pontuacao_media_sucesso'] = predictive_metrics.pop('avg_success_score')
        
        if 'success_score_correlation' in predictive_metrics:
            predictive_metrics['correlacao_pontuacao_sucesso'] = predictive_metrics.pop('success_score_correlation')
        
        return predictive_metrics
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching predictive metrics: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
