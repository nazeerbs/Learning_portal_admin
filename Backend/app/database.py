from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Import the unified settings object from the local config.py file
from .config import settings

# Create the SQLAlchemy engine using the DATABASE_URL that was
# validated and loaded by our robust config.py.
# We cast it to a string for compatibility.
engine = create_engine(str(settings.DATABASE_URL))

# Create a SessionLocal class. This is a factory that will create
# new database sessions whenever the get_db dependency is called.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine) 

