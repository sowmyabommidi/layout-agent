# 🎨 Compra Layout Agent

A **chat-based layout agent** that lets you transform design JSON through natural language instructions. Built for the Compra AI Engineer Intern assignment.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18 or newer
- npm or yarn
- An Anthropic API key ([get one here](https://console.anthropic.com))

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/layout-agent.git
cd layout-agent
```

### 2. Set up the backend
```bash
cd server
npm install

# Create .env file
cp .env.example .env
# Edit .env and add your Anthropic API key:
# ANTHROPIC_API_KEY=your_key_here
# PORT=3001

npm start
# Server runs on http://localhost:3001
```

### 3. Set up the frontend (in a new terminal)
```bash
cd client
npm install
npm run dev
# App runs on http://localhost:5173
```

### 4. Open the app
Navigate to **http://localhost:5173** in your browser.

---

## 💬 Example Instructions

| Instruction | What it does |
|------------|--------------|
| `Convert this design to 9:16` | Resizes artboard to 1080×1920, recomputes all positions |
| `Move the headline to the top` | Repositions headline text to top of canvas |
| `Keep the product large` | Scales up the Product.png image node |
| `Move the offer badge higher` | Moves "Limited time offer" text upward |
| `Make the headline smaller` | Reduces fontSize of the headline node |
| `Make the discount badge bigger` | Scales up the circle + "20% OFF" text |

---

## 🏗️ Project Structure

```
layout-agent/
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── App.jsx        # Main layout, state management
│   │   │   ├── ChatPanel.jsx  # Chat interface + suggested prompts
│   │   │   ├── MessageBubble.jsx  # User/assistant message bubbles
│   │   │   ├── JSONPanel.jsx  # Syntax-highlighted JSON viewer
│   │   │   └── WireframePreview.jsx  # Live wireframe preview
│   │   ├── data/
│   │   │   └── initialLayout.json  # Starting design JSON
│   │   └── utils/
│   │       └── syntaxHighlight.jsx  # JSON syntax highlighter
│   ├── index.html
│   └── vite.config.js
│
└── server/                    # Node.js + Express backend
    ├── index.js               # API routes + LLM integration
    ├── package.json
    └── .env.example
```

---

## 🧠 Approach & Architecture

### Overview
The agent follows a **hybrid transformation strategy**: deterministic math for safe operations (like aspect ratio conversion), and Claude (claude-sonnet-4) for nuanced layout reasoning (like "move the headline to the top").

### Key Design Decisions

**1. Normalized Coordinates as the Source of Truth**
Every node carries both absolute (`x`, `y`, `width`, `height`) and normalized (`nx`, `ny`, `nw`, `nh`) coordinates. When converting aspect ratios, I use normalized values to recompute absolute positions accurately, ensuring layouts don't break when the canvas resizes.

**2. Hybrid Approach**
- Aspect ratio changes are **pre-computed deterministically** in the server before sending to Claude. This guarantees pixel-accurate coordinate math.
- Semantic operations (move, resize, reorder) are delegated to Claude with a carefully engineered system prompt that explains the JSON schema, semantic roles, and transformation rules.

**3. System Prompt Engineering**
The system prompt tells Claude:
- The exact JSON schema with field meanings
- Semantic role mapping (e.g., "Product.png" = main product, "text with 'Luxury Comfort'" = headline)
- Transformation rules (always keep nx/ny/nw/nh in sync with x/y/width/height)
- Output format (strict JSON only, no commentary outside the object)

**4. Conversation Context**
The last 6 messages of chat history are passed with each request, enabling follow-up instructions like:
> "Now make it even smaller" (after "make the headline smaller")

**5. Validation**
Claude's output is always validated before sending to the frontend. If the returned JSON is malformed or missing required keys (`rootNodes`, `nodes`, artboard), the server returns an error without corrupting the layout.

**6. Undo/Redo**
Layout history is maintained client-side as a stack. Every successful AI update pushes to the stack; undo/redo walks the stack.

### Tech Stack
| Layer | Tool |
|-------|------|
| Frontend | React + Vite |
| Styling | Tailwind CSS + CSS Variables |
| Backend | Node.js + Express |
| LLM | Claude claude-sonnet-4 (Anthropic) |
| State | React useState |
| Preview | Absolute-positioned divs (scaled) |

---

## 📋 Evaluation Criteria Checklist

- ✅ **Chat interface** — scrollable history, typing indicator, suggested prompts
- ✅ **LLM integration** — Claude claude-sonnet-4 via @anthropic-ai/sdk
- ✅ **Layout reasoning** — semantic role detection, aspect ratio math, element positioning
- ✅ **JSON transformation** — full JSON returned and validated on every update
- ✅ **Follow-up instructions** — conversation history passed with each request
- ✅ **Wireframe preview** — scaled visual representation of all layers

---

## 📝 API Reference

### `POST /api/chat`
```json
{
  "message": "Convert this design to 9:16",
  "layout": { ...currentLayoutJSON },
  "history": [{ "role": "user", "content": "..." }, ...]
}
```

**Response:**
```json
{
  "updatedLayout": { ...updatedLayoutJSON },
  "assistantMessage": "I've converted the canvas to 9:16 (1080×1920) and recomputed all element positions."
}
```
