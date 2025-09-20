#!/usr/bin/env python3
"""
Setup script for Capim Data Analysis Project
"""

import os
import sys
import subprocess
import logging
from pathlib import Path

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

def run_command(command, cwd=None):
    """Run a command and return success status"""
    try:
        result = subprocess.run(command, shell=True, cwd=cwd, check=True, capture_output=True, text=True)
        logger.info(f"Successfully executed: {command}")
        return True
    except subprocess.CalledProcessError as e:
        logger.error(f"Failed to execute: {command}")
        logger.error(f"Error: {e.stderr}")
        return False

def setup_python_environment():
    """Set up Python virtual environment and install dependencies"""
    logger.info("Setting up Python environment...")
    
    # Create virtual environment
    if not run_command("python -m venv venv"):
        logger.error("Failed to create virtual environment")
        return False
    
    # Activate virtual environment and install dependencies
    if os.name == 'nt':  # Windows
        activate_cmd = "venv\\Scripts\\activate"
        pip_cmd = "venv\\Scripts\\pip"
        python_cmd = "venv\\Scripts\\python"
    else:  # Unix/Linux/Mac
        activate_cmd = "source venv/bin/activate"
        pip_cmd = "venv/bin/pip"
        python_cmd = "venv/bin/python"
    
    # Upgrade pip using python -m pip (more reliable on Windows)
    if not run_command(f"{python_cmd} -m pip install --upgrade pip"):
        logger.error("Failed to upgrade pip")
        return False
    
    # Install requirements using the virtual environment's pip
    if not run_command(f"{python_cmd} -m pip install -r requirements.txt"):
        logger.error("Failed to install Python dependencies")
        return False
    
    logger.info("Python environment setup completed")
    return True

def setup_database():
    """Set up SQLite database (no installation required)"""
    logger.info("Setting up SQLite database...")
    
    try:
        # Create data directory
        data_dir = Path("data")
        data_dir.mkdir(exist_ok=True)
        
        # Create SQLite database and tables
        import sqlite3
        db_path = data_dir / "capim_analysis.db"
        
        # Read and execute SQL schema
        sql_file = Path("sql/create_tables_sqlite.sql")
        if sql_file.exists():
            with open(sql_file, 'r') as f:
                sql_script = f.read()
            
            conn = sqlite3.connect(db_path)
            conn.executescript(sql_script)
            conn.close()
            
            logger.info(f"SQLite database created successfully at {db_path}")
            logger.info("Database setup completed - no installation required!")
            return True
        else:
            logger.error("SQL schema file not found")
            return False
            
    except Exception as e:
        logger.error(f"Database setup failed: {e}")
        return False

def setup_dashboard():
    """Set up React dashboard"""
    logger.info("Setting up React dashboard...")
    
    dashboard_dir = Path("dashboard")
    if not dashboard_dir.exists():
        logger.error("Dashboard directory not found")
        return False
    
    # Install Node.js dependencies
    if not run_command("npm install", cwd=dashboard_dir):
        logger.error("Failed to install Node.js dependencies")
        return False
    
    logger.info("Dashboard setup completed")
    return True

def create_sample_data():
    """Create sample data files"""
    logger.info("Creating sample data files...")
    
    data_dir = Path("data")
    data_dir.mkdir(exist_ok=True)
    
    # Copy sample files to data directory
    sample_files = [
        "sample_clinics.csv",
        "sample_subscriptions.csv", 
        "sample_activities.csv"
    ]
    
    for file in sample_files:
        src = Path(file)
        dst = data_dir / file.replace("sample_", "")
        if src.exists():
            import shutil
            shutil.copy2(src, dst)
            logger.info(f"Created {dst}")
    
    return True

def main():
    """Main setup function"""
    logger.info("Starting Capim Data Analysis Project setup...")
    
    # Check Python version
    if sys.version_info < (3, 8):
        logger.error("Python 3.8 or higher is required")
        return False
    
    # Setup steps
    steps = [
        ("Creating sample data", create_sample_data),
        ("Setting up Python environment", setup_python_environment),
        ("Setting up database", setup_database),
        ("Setting up dashboard", setup_dashboard)
    ]
    
    for step_name, step_func in steps:
        logger.info(f"Step: {step_name}")
        if not step_func():
            logger.error(f"Setup failed at step: {step_name}")
            return False
    
    logger.info("Setup completed successfully!")
    logger.info("\nNext steps:")
    logger.info("1. Update database configuration in config.py")
    logger.info("2. Run: python src/data_processing/main.py")
    logger.info("3. Start the API: python api/main.py")
    logger.info("4. Start the dashboard: cd dashboard && npm start")
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
