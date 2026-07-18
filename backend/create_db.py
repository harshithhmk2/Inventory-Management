import os
import psycopg
from dotenv import load_dotenv

# Load variables from .env file
load_dotenv()

db_user = os.getenv("POSTGRES_USER", "postgres")
db_password = os.getenv("POSTGRES_PASSWORD", "postgres")
db_host = os.getenv("POSTGRES_HOST", "localhost")
db_port = os.getenv("POSTGRES_PORT", "5432")
db_name = os.getenv("POSTGRES_DB", "inventory_db")

print(f"Connecting to PostgreSQL at {db_host}:{db_port} as user '{db_user}'...")

try:
    # Connect to the default 'postgres' database first to manage/create databases
    conn = psycopg.connect(
        host=db_host,
        port=db_port,
        user=db_user,
        password=db_password,
        dbname="postgres",
        autocommit=True  # Required for CREATE DATABASE statement
    )
    
    with conn.cursor() as cur:
        # Check if database exists
        cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = %s", (db_name,))
        exists = cur.fetchone()
        
        if not exists:
            print(f"Database '{db_name}' does not exist. Creating it...")
            # Execute CREATE DATABASE
            cur.execute(f"CREATE DATABASE {db_name}")
            print(f"Database '{db_name}' created successfully!")
        else:
            print(f"Database '{db_name}' already exists.")
            
    conn.close()
except Exception as e:
    print(f"\n[ERROR] Could not connect to PostgreSQL: {e}")
    print("\nTroubleshooting options:")
    print("1. Verify PostgreSQL is running.")
    print("2. Ensure your password is correct in the backend/.env file.")
    print("3. Check that the port (5432) matches your PostgreSQL server configuration.")
    exit(1)
