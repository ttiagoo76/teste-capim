import os
from dotenv import load_dotenv

load_dotenv()

# Database Configuration
# Using SQLite for easier setup - no installation required
DB_CONFIG = {
    'database': os.getenv('DB_NAME', 'data/capim_analysis.db'),
    'db_type': 'sqlite'  # sqlite, postgresql, mysql, etc.
}

# PostgreSQL configuration (if you want to use it later)
POSTGRES_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'port': os.getenv('DB_PORT', '5432'),
    'database': os.getenv('DB_NAME', 'capim_analysis'),
    'user': os.getenv('DB_USER', 'postgres'),
    'password': os.getenv('DB_PASSWORD', 'password')
}

# Application Configuration
APP_CONFIG = {
    'debug': os.getenv('DEBUG', 'True').lower() == 'true',
    'secret_key': os.getenv('SECRET_KEY', 'dev-secret-key')
}
