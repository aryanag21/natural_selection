"""SQLite Persistence Layer for Natural Selection.
"""
import sqlite3
import json
import os
from typing import Dict, Any, List, Optional
from datetime import datetime

DEFAULT_DB_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "data", "experiments"))
DEFAULT_DB_PATH = os.path.join(DEFAULT_DB_DIR, "natural_selection.db")

class Database:
    def __init__(self, db_path: str = DEFAULT_DB_PATH):
        self.db_path = db_path
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        self.init_db()

    def get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def init_db(self) -> None:
        """Create tables if they do not exist."""
        with self.get_connection() as conn:
            cursor = conn.cursor()

            # Experiments table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS experiments (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    config_json TEXT NOT NULL,
                    status TEXT NOT NULL,
                    total_ticks INTEGER DEFAULT 0,
                    sim_time REAL DEFAULT 0.0
                )
            """)

            # Snapshots table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS simulation_snapshots (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    experiment_id TEXT NOT NULL,
                    tick INTEGER NOT NULL,
                    sim_time REAL NOT NULL,
                    population_count INTEGER NOT NULL,
                    metrics_json TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (experiment_id) REFERENCES experiments (id)
                )
            """)

            # Genealogy historical records
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS genealogy_records (
                    fly_id TEXT PRIMARY KEY,
                    experiment_id TEXT NOT NULL,
                    parent_a_id TEXT,
                    parent_b_id TEXT,
                    generation INTEGER NOT NULL,
                    birth_time REAL NOT NULL,
                    death_time REAL,
                    lifespan REAL,
                    cause_of_death TEXT,
                    genome_json TEXT NOT NULL,
                    mutations_json TEXT NOT NULL,
                    is_random_genome INTEGER DEFAULT 0,
                    FOREIGN KEY (experiment_id) REFERENCES experiments (id)
                )
            """)

            conn.commit()

    def save_experiment(
        self,
        exp_id: str,
        name: str,
        config: Dict[str, Any],
        ticks: int,
        sim_time: float
    ) -> None:
        now = datetime.utcnow().isoformat()
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT OR REPLACE INTO experiments (id, name, created_at, config_json, status, total_ticks, sim_time)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (exp_id, name, now, json.dumps(config), "SAVED", ticks, sim_time))
            conn.commit()

    def list_experiments(self) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT id, name, created_at, status, total_ticks, sim_time FROM experiments ORDER BY created_at DESC")
            rows = cursor.fetchall()
            return [dict(r) for r in rows]

    def record_snapshot(
        self,
        exp_id: str,
        tick: int,
        sim_time: float,
        population_count: int,
        metrics: Dict[str, Any]
    ) -> None:
        now = datetime.utcnow().isoformat()
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO simulation_snapshots (experiment_id, tick, sim_time, population_count, metrics_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (exp_id, tick, sim_time, population_count, json.dumps(metrics), now))
            conn.commit()

    def save_genealogy_record(self, exp_id: str, rec: Dict[str, Any]) -> None:
        with self.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT OR REPLACE INTO genealogy_records
                (fly_id, experiment_id, parent_a_id, parent_b_id, generation, birth_time, death_time, lifespan, cause_of_death, genome_json, mutations_json, is_random_genome)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                rec["fly_id"],
                exp_id,
                rec.get("parent_a_id"),
                rec.get("parent_b_id"),
                rec["generation"],
                rec["birth_time"],
                rec.get("death_time"),
                rec.get("lifespan"),
                rec.get("cause"),
                json.dumps(rec.get("genome", {})),
                json.dumps(rec.get("genome", {}).get("mutations", [])),
                1 if rec.get("genome", {}).get("is_random_genome") else 0
            ))
            conn.commit()
