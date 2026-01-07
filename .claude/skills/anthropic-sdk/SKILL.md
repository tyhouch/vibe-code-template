# Anthropic SDK Patterns

Use when adding AI features like chat, assistants, or Claude integration.

## Backend Setup

The SDK is already installed. Initialize the client:

```python
# backend/ai.py
import os
from anthropic import Anthropic

client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
```

## Basic Completion

```python
from ai import client

def get_completion(prompt: str) -> str:
    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        messages=[
            {"role": "user", "content": prompt}
        ]
    )
    return message.content[0].text
```

## Streaming Responses

### Backend Endpoint

```python
# backend/routes/chat.py
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from ai import client

router = APIRouter(prefix="/api/chat", tags=["chat"])

class ChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None

@router.post("/stream")
async def chat_stream(request: ChatRequest):
    def generate():
        with client.messages.stream(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            messages=[{"role": "user", "content": request.message}]
        ) as stream:
            for text in stream.text_stream:
                yield f"data: {text}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream"
    )
```

### Frontend Streaming

```tsx
// components/chat/chat-interface.tsx
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type Message = {
  role: "user" | "assistant"
  content: string
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)

  const sendMessage = async () => {
    if (!input.trim() || isStreaming) return

    const userMessage: Message = { role: "user", content: input }
    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsStreaming(true)

    const assistantMessage: Message = { role: "assistant", content: "" }
    setMessages(prev => [...prev, assistantMessage])

    const response = await fetch("http://localhost:8000/api/chat/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: input })
    })

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()

    while (reader) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split("\n")

      for (const line of lines) {
        if (line.startsWith("data: ") && line !== "data: [DONE]") {
          const text = line.slice(6)
          setMessages(prev => {
            const updated = [...prev]
            updated[updated.length - 1].content += text
            return updated
          })
        }
      }
    }

    setIsStreaming(false)
  }

  return (
    <div className="flex flex-col h-[600px]">
      <div className="flex-1 overflow-y-auto space-y-4 p-4">
        {messages.map((message, i) => (
          <div
            key={i}
            className={`p-3 rounded-lg ${
              message.role === "user"
                ? "bg-zinc-100 ml-auto max-w-[80%]"
                : "bg-blue-50 mr-auto max-w-[80%]"
            }`}
          >
            {message.content}
          </div>
        ))}
      </div>

      <div className="flex gap-2 p-4 border-t">
        <Input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
          placeholder="Type a message..."
          disabled={isStreaming}
        />
        <Button onClick={sendMessage} disabled={isStreaming}>
          Send
        </Button>
      </div>
    </div>
  )
}
```

## Tool Use

```python
# backend/routes/chat.py
from anthropic import Anthropic

tools = [
    {
        "name": "get_weather",
        "description": "Get the current weather in a location",
        "input_schema": {
            "type": "object",
            "properties": {
                "location": {
                    "type": "string",
                    "description": "City and state, e.g. San Francisco, CA"
                }
            },
            "required": ["location"]
        }
    }
]

def handle_tool_call(name: str, input: dict) -> str:
    if name == "get_weather":
        # Mock implementation
        return f"72°F and sunny in {input['location']}"
    return "Unknown tool"

@router.post("/with-tools")
async def chat_with_tools(request: ChatRequest):
    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        tools=tools,
        messages=[{"role": "user", "content": request.message}]
    )

    # Check if Claude wants to use a tool
    if response.stop_reason == "tool_use":
        tool_use = next(
            block for block in response.content
            if block.type == "tool_use"
        )
        tool_result = handle_tool_call(tool_use.name, tool_use.input)

        # Continue conversation with tool result
        final_response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            messages=[
                {"role": "user", "content": request.message},
                {"role": "assistant", "content": response.content},
                {
                    "role": "user",
                    "content": [{
                        "type": "tool_result",
                        "tool_use_id": tool_use.id,
                        "content": tool_result
                    }]
                }
            ]
        )
        return {"response": final_response.content[0].text}

    return {"response": response.content[0].text}
```

## System Prompts

```python
response = client.messages.create(
    model="claude-sonnet-4-20250514",
    max_tokens=1024,
    system="You are a helpful assistant that specializes in Python programming.",
    messages=[{"role": "user", "content": "How do I read a file?"}]
)
```

## Conversation History

```python
# Store conversation history
conversation = []

def add_message(role: str, content: str):
    conversation.append({"role": role, "content": content})

def get_response(user_message: str) -> str:
    add_message("user", user_message)

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        messages=conversation
    )

    assistant_message = response.content[0].text
    add_message("assistant", assistant_message)

    return assistant_message
```
