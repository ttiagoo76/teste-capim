import pandas as pd
from sqlalchemy import create_engine
from contextlib import contextmanager
from config import DB_CONFIG
import logging
import sqlite3
from pathlib import Path

logger = logging.getLogger(__name__)

class DatabaseManager:
    def __init__(self):
        # Create data directory if it doesn't exist
        data_dir = Path("data")
        data_dir.mkdir(exist_ok=True)
        
        if DB_CONFIG['db_type'] == 'sqlite':
            # SQLite connection string
            self.connection_string = f"sqlite:///{DB_CONFIG['database']}"
            self.engine = create_engine(self.connection_string)
        else:
            # PostgreSQL connection string (for future use)
            from config import POSTGRES_CONFIG
            self.connection_string = f"postgresql://{POSTGRES_CONFIG['user']}:{POSTGRES_CONFIG['password']}@{POSTGRES_CONFIG['host']}:{POSTGRES_CONFIG['port']}/{POSTGRES_CONFIG['database']}"
            self.engine = create_engine(self.connection_string)
    
    @contextmanager
    def get_connection(self):
        """Context manager for database connections"""
        conn = None
        try:
            if DB_CONFIG['db_type'] == 'sqlite':
                conn = sqlite3.connect(DB_CONFIG['database'])
            else:
                import psycopg2
                from config import POSTGRES_CONFIG
                conn = psycopg2.connect(**POSTGRES_CONFIG)
            yield conn
        except Exception as e:
            if conn:
                conn.rollback()
            logger.error(f"Database connection error: {e}")
            raise
        finally:
            if conn:
                conn.close()
    
    def execute_query(self, query: str, params: tuple = None) -> pd.DataFrame:
        """Execute a query and return results as DataFrame"""
        try:
            if DB_CONFIG['db_type'] == 'sqlite':
                # For SQLite, use the engine directly
                return pd.read_sql_query(query, self.engine, params=params)
            else:
                # For PostgreSQL, use connection
                with self.get_connection() as conn:
                    return pd.read_sql_query(query, conn, params=params)
        except Exception as e:
            logger.error(f"Query execution error: {e}")
            raise
    
    def execute_update(self, query: str, params: tuple = None) -> int:
        """Execute an update/insert query and return affected rows"""
        try:
            with self.get_connection() as conn:
                cursor = conn.cursor()
                cursor.execute(query, params)
                conn.commit()
                return cursor.rowcount
        except Exception as e:
            logger.error(f"Update execution error: {e}")
            raise
    
    def create_table_from_dataframe(self, df: pd.DataFrame, table_name: str, if_exists: str = 'replace'):
        """Create a table from a DataFrame"""
        try:
            df.to_sql(table_name, self.engine, if_exists=if_exists, index=False)
            logger.info(f"Table {table_name} created successfully")
        except Exception as e:
            logger.error(f"Table creation error: {e}")
            raise
    
    def get_table_info(self, table_name: str) -> pd.DataFrame:
        """Get table schema information"""
        query = """
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = %s
        ORDER BY ordinal_position
        """
        return self.execute_query(query, (table_name,))

# Global database manager instance
db_manager = DatabaseManager()
