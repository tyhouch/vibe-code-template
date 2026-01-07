# SQLite Patterns

Use when creating or modifying database tables, migrations, or queries.

## Database Location

- Database file: `database/database.db` (gitignored)
- Migrations: `database/migrations/`
- Connection string: `sqlite:///./database/database.db`

## Migration Pattern

### Creating a Migration

1. Create numbered file: `database/migrations/001_create_items.py`

```python
"""
Migration: Create items table
"""

UP = """
CREATE TABLE items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

DOWN = """
DROP TABLE items;
"""
```

### Migration Runner

Add to `backend/database.py`:

```python
import sqlite3
import os
import importlib.util
from pathlib import Path

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./database/database.db")

def get_db():
    """Get database connection with row factory."""
    db_path = DATABASE_URL.replace("sqlite:///", "")
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def run_migrations():
    """Run all pending migrations."""
    db = get_db()

    # Create migrations tracking table
    db.execute("""
        CREATE TABLE IF NOT EXISTS _migrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Get applied migrations
    applied = {row[0] for row in db.execute("SELECT name FROM _migrations").fetchall()}

    # Find migration files
    migrations_dir = Path("../database/migrations")
    migration_files = sorted(migrations_dir.glob("*.py"))

    for migration_file in migration_files:
        name = migration_file.stem
        if name in applied or name == "README":
            continue

        # Load and run migration
        spec = importlib.util.spec_from_file_location(name, migration_file)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)

        print(f"Running migration: {name}")
        db.executescript(module.UP)
        db.execute("INSERT INTO _migrations (name) VALUES (?)", (name,))
        db.commit()
        print(f"Applied: {name}")
```

## Querying from FastAPI

```python
from database import get_db

@router.get("/api/items")
async def list_items():
    db = get_db()
    rows = db.execute("SELECT * FROM items ORDER BY created_at DESC").fetchall()
    return [dict(row) for row in rows]

@router.get("/api/items/{item_id}")
async def get_item(item_id: int):
    db = get_db()
    row = db.execute("SELECT * FROM items WHERE id = ?", (item_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Item not found")
    return dict(row)

@router.post("/api/items")
async def create_item(item: ItemCreate):
    db = get_db()
    cursor = db.execute(
        "INSERT INTO items (name, description, price) VALUES (?, ?, ?)",
        (item.name, item.description, item.price)
    )
    db.commit()
    return {"id": cursor.lastrowid, **item.dict()}
```

## Common Table Patterns

### Basic table with timestamps

```sql
CREATE TABLE items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Foreign key relationship

```sql
CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);
```

### Unique constraint

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL
);
```

### Index for performance

```sql
CREATE INDEX idx_items_created_at ON items(created_at);
CREATE INDEX idx_comments_item_id ON comments(item_id);
```

## Complete Migration Example

```python
# database/migrations/001_initial.py
"""
Migration: Initial schema with items and comments
"""

UP = """
CREATE TABLE items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL,
    author TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE INDEX idx_comments_item_id ON comments(item_id);
"""

DOWN = """
DROP INDEX idx_comments_item_id;
DROP TABLE comments;
DROP TABLE items;
"""
```
