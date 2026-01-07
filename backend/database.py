import sqlite3
import os
from pathlib import Path

DATABASE_PATH = Path(__file__).parent.parent / "database" / "database.db"


def get_db() -> sqlite3.Connection:
    """Get database connection with row factory for dict-like access."""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Initialize database and run any pending migrations."""
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    db = get_db()

    # Create migrations tracking table
    db.execute("""
        CREATE TABLE IF NOT EXISTS _migrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    db.commit()

    # Run migrations from database/migrations/*.py
    migrations_dir = Path(__file__).parent.parent / "database" / "migrations"
    if migrations_dir.exists():
        import importlib.util

        applied = {row[0] for row in db.execute("SELECT name FROM _migrations").fetchall()}

        for migration_file in sorted(migrations_dir.glob("[0-9]*.py")):
            name = migration_file.stem
            if name in applied:
                continue

            spec = importlib.util.spec_from_file_location(name, migration_file)
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)

            print(f"Running migration: {name}")
            db.executescript(module.UP)
            db.execute("INSERT INTO _migrations (name) VALUES (?)", (name,))
            db.commit()

    return db
