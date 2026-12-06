"""Initializes the SQLite database schema for experiments and snapshots.
"""
import sys
import os

# Add root directory to python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.database import Database

def main():
    print("Initializing Natural Selection database...")
    db = Database()
    print(f"[OK] Database successfully initialized at: {db.db_path}")

if __name__ == "__main__":
    main()
