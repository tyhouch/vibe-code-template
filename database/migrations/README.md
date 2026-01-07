# Database Migrations

This project uses a simple migration pattern for SQLite.

## Migration Files

Each migration is a Python file that runs SQL statements. Migrations are numbered sequentially:

```
migrations/
  001_initial.py
  002_add_users.py
  003_add_sessions.py
```

## Creating a Migration

1. Create a new file with the next number: `00X_description.py`
2. Use this template:

```python
"""
Migration: Description of what this does
"""

UP = """
CREATE TABLE example (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

DOWN = """
DROP TABLE example;
"""
```

## Running Migrations

From the backend directory:

```bash
python -c "from database import run_migrations; run_migrations()"
```

## Notes

- Migrations run in order by filename
- Each migration runs once (tracked in `_migrations` table)
- Always test migrations on a copy of your database first
- The `database.db` file is gitignored - each developer has their own local copy
