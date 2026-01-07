# Testing Patterns

Use when adding tests to the frontend or backend.

## Backend Testing (pytest)

### Setup

Add to `backend/requirements.txt`:
```
pytest==8.0.0
pytest-asyncio==0.23.0
httpx==0.27.0
```

Create `backend/tests/conftest.py`:
```python
import pytest
from fastapi.testclient import TestClient
from main import app

@pytest.fixture
def client():
    return TestClient(app)

@pytest.fixture
def test_db():
    """Create a test database."""
    import sqlite3
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    # Run migrations here if needed
    yield conn
    conn.close()
```

### Test File Location

```
backend/
  tests/
    __init__.py
    conftest.py
    test_health.py
    test_items.py
```

### Writing Backend Tests

```python
# backend/tests/test_health.py

def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
```

```python
# backend/tests/test_items.py

def test_create_item(client):
    response = client.post("/api/items", json={
        "name": "Test Item",
        "description": "A test item",
        "price": 9.99
    })
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Test Item"
    assert data["price"] == 9.99
    assert "id" in data

def test_get_item_not_found(client):
    response = client.get("/api/items/99999")
    assert response.status_code == 404

def test_list_items(client):
    response = client.get("/api/items")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
```

### Running Backend Tests

```bash
cd backend && pytest
cd backend && pytest -v              # Verbose
cd backend && pytest tests/test_items.py  # Specific file
cd backend && pytest -k "test_create"     # By name pattern
```

## Frontend Testing (Vitest)

### Setup

```bash
cd frontend && npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

Add to `frontend/package.json`:
```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

Create `frontend/vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
})
```

Create `frontend/tests/setup.ts`:
```typescript
import '@testing-library/jest-dom'
```

### Test File Location

```
frontend/
  tests/
    setup.ts
    components/
      item-card.test.tsx
    app/
      page.test.tsx
```

### Writing Frontend Tests

```tsx
// frontend/tests/components/item-card.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ItemCard } from '@/components/items/item-card'

describe('ItemCard', () => {
  it('renders item name', () => {
    render(
      <ItemCard
        id={1}
        name="Test Item"
        description="A description"
        price={29.99}
      />
    )
    expect(screen.getByText('Test Item')).toBeInTheDocument()
  })

  it('renders price formatted', () => {
    render(
      <ItemCard
        id={1}
        name="Test Item"
        description={null}
        price={29.99}
      />
    )
    expect(screen.getByText('$29.99')).toBeInTheDocument()
  })
})
```

```tsx
// frontend/tests/app/page.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Home from '@/app/page'

// Mock the API client
vi.mock('@/lib/api', () => ({
  apiClient: {
    get: vi.fn().mockResolvedValue({ status: 'ok' })
  }
}))

describe('Home', () => {
  it('renders welcome message', async () => {
    render(<Home />)
    expect(screen.getByText(/Welcome to Vibe Code Kit/i)).toBeInTheDocument()
  })
})
```

### Running Frontend Tests

```bash
cd frontend && npm test       # Watch mode
cd frontend && npm run test:run  # Single run
```

## Testing Checklist

### Backend
- [ ] Health endpoint returns 200
- [ ] CRUD operations work correctly
- [ ] Validation errors return 422
- [ ] Not found returns 404
- [ ] Auth endpoints work (if applicable)

### Frontend
- [ ] Components render correctly
- [ ] User interactions work
- [ ] API integration works
- [ ] Error states display correctly
- [ ] Loading states display correctly
