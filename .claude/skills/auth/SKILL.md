# Auth Patterns

Use when adding user authentication, login, or protected routes.

## Database Schema

```python
# database/migrations/003_create_auth.py
"""
Migration: Create users and sessions tables
"""

UP = """
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
"""

DOWN = """
DROP INDEX idx_sessions_user_id;
DROP TABLE sessions;
DROP TABLE users;
"""
```

## Password Hashing

Add to `backend/requirements.txt`:
```
passlib[bcrypt]==1.7.4
```

```python
# backend/auth.py
from passlib.context import CryptContext
import secrets
from datetime import datetime, timedelta

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(password: str, hashed: str) -> bool:
    return pwd_context.verify(password, hashed)

def generate_session_id() -> str:
    return secrets.token_urlsafe(32)

def get_session_expiry() -> datetime:
    return datetime.now() + timedelta(days=7)
```

## Auth Endpoints

```python
# backend/routes/auth.py
from fastapi import APIRouter, HTTPException, Response, Cookie
from pydantic import BaseModel, EmailStr
from database import get_db
from auth import hash_password, verify_password, generate_session_id, get_session_expiry
from datetime import datetime

router = APIRouter(prefix="/api/auth", tags=["auth"])

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    name: str | None = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    name: str | None

@router.post("/register", response_model=UserResponse)
async def register(request: RegisterRequest, response: Response):
    db = get_db()

    # Check if email exists
    existing = db.execute(
        "SELECT id FROM users WHERE email = ?", (request.email,)
    ).fetchone()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Create user
    password_hash = hash_password(request.password)
    cursor = db.execute(
        "INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)",
        (request.email, password_hash, request.name)
    )
    user_id = cursor.lastrowid

    # Create session
    session_id = generate_session_id()
    expires_at = get_session_expiry()
    db.execute(
        "INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)",
        (session_id, user_id, expires_at)
    )
    db.commit()

    response.set_cookie(
        key="session_id",
        value=session_id,
        httponly=True,
        secure=False,  # Set True in production
        samesite="lax",
        expires=expires_at
    )

    return {"id": user_id, "email": request.email, "name": request.name}

@router.post("/login", response_model=UserResponse)
async def login(request: LoginRequest, response: Response):
    db = get_db()

    user = db.execute(
        "SELECT * FROM users WHERE email = ?", (request.email,)
    ).fetchone()

    if not user or not verify_password(request.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Create session
    session_id = generate_session_id()
    expires_at = get_session_expiry()
    db.execute(
        "INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)",
        (session_id, user["id"], expires_at)
    )
    db.commit()

    response.set_cookie(
        key="session_id",
        value=session_id,
        httponly=True,
        secure=False,
        samesite="lax",
        expires=expires_at
    )

    return {"id": user["id"], "email": user["email"], "name": user["name"]}

@router.post("/logout")
async def logout(response: Response, session_id: str = Cookie(None)):
    if session_id:
        db = get_db()
        db.execute("DELETE FROM sessions WHERE id = ?", (session_id,))
        db.commit()

    response.delete_cookie("session_id")
    return {"message": "Logged out"}

@router.get("/me", response_model=UserResponse)
async def get_current_user(session_id: str = Cookie(None)):
    if not session_id:
        raise HTTPException(status_code=401, detail="Not authenticated")

    db = get_db()
    session = db.execute(
        """SELECT users.* FROM sessions
           JOIN users ON sessions.user_id = users.id
           WHERE sessions.id = ? AND sessions.expires_at > ?""",
        (session_id, datetime.now())
    ).fetchone()

    if not session:
        raise HTTPException(status_code=401, detail="Session expired")

    return {"id": session["id"], "email": session["email"], "name": session["name"]}
```

## Auth Context (Frontend)

```tsx
// lib/auth-context.tsx
"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { apiClient } from "./api"

type User = {
  id: number
  email: string
  name: string | null
}

type AuthContextType = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name?: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient
      .get<User>("/api/auth/me")
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const login = async (email: string, password: string) => {
    const user = await apiClient.post<User>("/api/auth/login", { email, password })
    setUser(user)
  }

  const register = async (email: string, password: string, name?: string) => {
    const user = await apiClient.post<User>("/api/auth/register", { email, password, name })
    setUser(user)
  }

  const logout = async () => {
    await apiClient.post("/api/auth/logout", {})
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within AuthProvider")
  return context
}
```

## Wrap App with Provider

```tsx
// app/layout.tsx
import { AuthProvider } from "@/lib/auth-context"

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {/* header, etc */}
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
```

## Protected Route Component

```tsx
// components/auth/protected-route.tsx
"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) return <div>Loading...</div>
  if (!user) return null

  return <>{children}</>
}
```

## Login Page

```tsx
// app/login/page.tsx
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    try {
      await login(email, password)
      router.push("/")
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div className="max-w-sm mx-auto mt-20 space-y-6">
      <h1 className="text-2xl font-semibold text-center">Login</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button type="submit" className="w-full">Login</Button>
      </form>

      <p className="text-center text-sm text-zinc-500">
        Don't have an account? <Link href="/register" className="text-zinc-900 hover:underline">Register</Link>
      </p>
    </div>
  )
}
```
