# FastAPI Patterns

Use when creating or modifying FastAPI endpoints, models, or backend logic.

## Recommended Structure

When adding features, organize code into layers:

```
backend/
├── main.py                 # App entry, CORS, lifespan (keep thin)
├── database.py             # Connection helper, migrations
├── routes/
│   ├── __init__.py
│   └── items.py            # HTTP layer - request/response handling
├── services/
│   ├── __init__.py
│   └── item_service.py     # Business logic
├── repositories/
│   ├── __init__.py
│   └── item_repository.py  # Database queries
└── models/
    ├── __init__.py
    └── item.py             # Pydantic request/response schemas
```

**Layer responsibilities:**
- **Routes**: Parse requests, validate input, call services, return responses
- **Services**: Business logic, orchestration, validation rules
- **Repositories**: SQL queries, database operations
- **Models**: Pydantic schemas for API contracts

## Creating a New Feature

When user asks for a new resource (e.g., "add notes"), create:

### 1. Models (`models/note.py`)

```python
from pydantic import BaseModel
from datetime import datetime

class NoteCreate(BaseModel):
    title: str
    content: str | None = None

class NoteUpdate(BaseModel):
    title: str | None = None
    content: str | None = None

class NoteResponse(BaseModel):
    id: int
    title: str
    content: str | None
    created_at: datetime
```

### 2. Repository (`repositories/note_repository.py`)

```python
from database import get_db
from datetime import datetime

class NoteRepository:
    def get_all(self) -> list[dict]:
        db = get_db()
        rows = db.execute("SELECT * FROM notes ORDER BY created_at DESC").fetchall()
        return [dict(row) for row in rows]

    def get_by_id(self, note_id: int) -> dict | None:
        db = get_db()
        row = db.execute("SELECT * FROM notes WHERE id = ?", (note_id,)).fetchone()
        return dict(row) if row else None

    def create(self, title: str, content: str | None) -> dict:
        db = get_db()
        now = datetime.now()
        cursor = db.execute(
            "INSERT INTO notes (title, content, created_at) VALUES (?, ?, ?)",
            (title, content, now)
        )
        db.commit()
        return {"id": cursor.lastrowid, "title": title, "content": content, "created_at": now}

    def update(self, note_id: int, title: str | None, content: str | None) -> dict | None:
        existing = self.get_by_id(note_id)
        if not existing:
            return None

        db = get_db()
        new_title = title if title is not None else existing["title"]
        new_content = content if content is not None else existing["content"]

        db.execute(
            "UPDATE notes SET title = ?, content = ? WHERE id = ?",
            (new_title, new_content, note_id)
        )
        db.commit()
        return {**existing, "title": new_title, "content": new_content}

    def delete(self, note_id: int) -> bool:
        db = get_db()
        result = db.execute("DELETE FROM notes WHERE id = ?", (note_id,))
        db.commit()
        return result.rowcount > 0

note_repository = NoteRepository()
```

### 3. Service (`services/note_service.py`)

```python
from repositories.note_repository import note_repository
from fastapi import HTTPException

class NoteService:
    def list_notes(self) -> list[dict]:
        return note_repository.get_all()

    def get_note(self, note_id: int) -> dict:
        note = note_repository.get_by_id(note_id)
        if not note:
            raise HTTPException(status_code=404, detail="Note not found")
        return note

    def create_note(self, title: str, content: str | None) -> dict:
        return note_repository.create(title, content)

    def update_note(self, note_id: int, title: str | None, content: str | None) -> dict:
        note = note_repository.update(note_id, title, content)
        if not note:
            raise HTTPException(status_code=404, detail="Note not found")
        return note

    def delete_note(self, note_id: int) -> None:
        if not note_repository.delete(note_id):
            raise HTTPException(status_code=404, detail="Note not found")

note_service = NoteService()
```

### 4. Routes (`routes/notes.py`)

```python
from fastapi import APIRouter
from models.note import NoteCreate, NoteUpdate, NoteResponse
from services.note_service import note_service

router = APIRouter(prefix="/api/notes", tags=["notes"])

@router.get("", response_model=list[NoteResponse])
async def list_notes():
    return note_service.list_notes()

@router.get("/{note_id}", response_model=NoteResponse)
async def get_note(note_id: int):
    return note_service.get_note(note_id)

@router.post("", response_model=NoteResponse, status_code=201)
async def create_note(note: NoteCreate):
    return note_service.create_note(note.title, note.content)

@router.put("/{note_id}", response_model=NoteResponse)
async def update_note(note_id: int, note: NoteUpdate):
    return note_service.update_note(note_id, note.title, note.content)

@router.delete("/{note_id}", status_code=204)
async def delete_note(note_id: int):
    note_service.delete_note(note_id)
```

### 5. Register in `main.py`

```python
from routes.notes import router as notes_router
app.include_router(notes_router)
```

### 6. Create Migration

See `sqlite-patterns` skill for migration setup.

## Simple Cases

For very simple features, you can skip services and have routes call repositories directly. Use your judgment - if there's no business logic beyond CRUD, keep it simple.

## Error Handling

Use HTTPException with appropriate status codes:

```python
from fastapi import HTTPException, status

raise HTTPException(status_code=404, detail="Not found")
raise HTTPException(status_code=400, detail="Invalid input")
raise HTTPException(status_code=401, detail="Not authenticated")
raise HTTPException(status_code=403, detail="Not authorized")
```
