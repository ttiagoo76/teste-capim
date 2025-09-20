#!/usr/bin/env python3
"""
Run the Capim analysis without database setup
This script processes the data and saves results to CSV files only
"""

import logging
import pandas as pd
from pathlib import Path
from src.data_processing.data_loader import DataLoader
from src.data_processing.data_integrator import DataIntegrator
import json

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('data_processing.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

def main():
    """Main processing function without database"""
    try:
        # Initialize data loader
        data_loader = DataLoader()
        
        # Define data file paths
        data_dir = Path("data")
        clinics_file = data_dir / "clinics.csv"
        subscriptions_file = data_dir / "subscriptions.csv"
        activities_file = data_dir / "activities.csv"
        
        # Check if data files exist
        if not all([clinics_file.exists(), subscriptions_file.exists(), activities_file.exists()]):
            logger.error("Required data files not found. Please ensure the following files exist:")
            logger.error(f"- {clinics_file}")
            logger.error(f"- {subscriptions_file}")
            logger.error(f"- {activities_file}")
            return
        
        # Load data
        logger.info("Loading data files...")
        clinics_df = data_loader.load_clinics_data(str(clinics_file))
        subscriptions_df = data_loader.load_subscriptions_data(str(subscriptions_file))
        activities_df = data_loader.load_activities_data(str(activities_file))
        
        # Validate data quality
        logger.info("Validating data quality...")
        issues = data_loader.validate_data_quality()
        
        for source, source_issues in issues.items():
            if source_issues:
                logger.warning(f"Data quality issues in {source}: {source_issues}")
            else:
                logger.info(f"No data quality issues found in {source}")
        
        # Create unified model
        logger.info("Creating unified data model...")
        integrator = DataIntegrator(data_loader)
        unified_df = integrator.create_unified_model()
        
        # Save unified model to CSV
        output_file = "data/unified_clinic_model.csv"
        unified_df.to_csv(output_file, index=False)
        logger.info(f"Unified model saved to {output_file}")
        
        # Generate analysis summary
        logger.info("Generating analysis summary...")
        summary = integrator.get_analysis_summary()
        
        # Save summary to JSON
        with open('data/analysis_summary.json', 'w') as f:
            json.dump(summary, f, indent=2, default=str)
        
        # Print summary
        print("\n" + "="*50)
        print("ANALYSIS SUMMARY")
        print("="*50)
        print(f"Total clinics: {summary['total_clinics']}")
        print(f"Eligible for analysis: {summary['eligible_for_analysis']}")
        print(f"Chain clinics excluded: {summary['chain_clinics_excluded']}")
        print(f"\nTrial Statistics:")
        for status, count in summary['trial_stats'].items():
            print(f"  {status}: {count}")
        print(f"\nSubscription Statistics:")
        for stat, value in summary['SUBSCRIPTION_STATS'].items():
            if isinstance(value, float):
                print(f"  {stat}: {value:.2%}")
            else:
                print(f"  {stat}: {value}")
        print(f"\nActivity Statistics:")
        for stat, value in summary['activity_stats'].items():
            if isinstance(value, float):
                print(f"  {stat}: {value:.2f}")
            else:
                print(f"  {stat}: {value}")
        print("="*50)
        
        logger.info("Data processing completed successfully!")
        logger.info("\nNext steps:")
        logger.info("1. Install PostgreSQL if you want database functionality")
        logger.info("2. Start the dashboard: cd dashboard && npm start")
        logger.info("3. View the results in data/unified_clinic_model.csv")
        
    except Exception as e:
        logger.error(f"Data processing failed: {e}")
        raise

if __name__ == "__main__":
    main()
