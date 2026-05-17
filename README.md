# 🎨 Compra Layout Agent

A **chat-based layout agent** that lets you transform design JSON through natural language instructions. Built for the Compra AI Engineer Intern assignment.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18 or newer
- npm or yarn
- A free Groq API key ([get one free at https://console.groq.com](https://console.groq.com))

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
# Edit .env and add your Groq API key:
# GROQ_API_KEY=your_key_here
# PORT=3001

node index.js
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
│   │   │   ├── App.jsx            # Main layout, state management
│   │   │   ├── ChatPanel.jsx      # Chat interface + suggested prompts
│   │   │   ├── MessageBubble.jsx  # User/assistant message bubbles
│   │   │   ├── JSONPanel.jsx      # Syntax-highlighted JSON viewer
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
The agent follows a **hybrid transformation strategy**: deterministic math for safe operations (like aspect ratio conversion), and Groq (Llama 3.3 70B) for nuanced layout reasoning (like "move the headline to the top").

### Key Design Decisions

**1. Normalized Coordinates as the Source of Truth**
Every node carries both absolute (`x`, `y`, `width`, `height`) and normalized (`nx`, `ny`, `nw`, `nh`) coordinates. When converting aspect ratios, normalized values are used to recompute absolute positions accurately, ensuring layouts don't break when the canvas resizes.

**2. Hybrid Approach**
- Aspect ratio changes are **pre-computed deterministically** in the server — no LLM call needed. This guarantees pixel-accurate coordinate math instantly.
- Semantic operations (move, resize, reorder) are delegated to Groq (Llama 3.3 70B) with a carefully engineered prompt that explains the JSON schema, semantic roles, and transformation rules.

**3. Aggressive Token Compression**
Since Groq's free tier has token limits, the layout is sent as a compact text summary instead of full JSON. Only changed nodes are returned by the LLM, keeping requests well within free tier limits.

**4. System Prompt Engineering**
The prompt tells the LLM:
- The canvas dimensions and node positions in compact format
- Semantic role mapping (e.g., `"Product.png"` = main product, `"Luxury Comfort..."` = headline)
- Transformation rules (always keep `nx/ny/nw/nh` in sync with `x/y/width/height`)
- Output format (strict JSON only, only changed nodes)

**5. Conversation Context**
The last 4 messages of chat history are passed with each request, enabling follow-up instructions like:
> "Now make it even smaller" (after "make the headline smaller")

**6. Validation**
The LLM output is always validated before sending to the frontend. If the returned JSON is malformed or missing required keys (`rootNodes`, `nodes`, artboard), the server returns an error without corrupting the layout.

**7. Undo/Redo**
Layout history is maintained client-side as a stack. Every successful AI update pushes to the stack; undo/redo walks the stack without any server calls.

### Tech Stack

| Layer | Tool |
|-------|------|
| Frontend | React + Vite |
| Styling | Tailwind CSS + CSS Variables |
| Backend | Node.js + Express |
| LLM | Groq API (Llama 3.3 70B) — Free tier |
| State | React useState |
| Preview | Absolute-positioned divs (scaled wireframe) |

---

## 📋 Evaluation Criteria Checklist

- ✅ **Chat interface** — scrollable history, typing indicator, suggested prompts
- ✅ **LLM integration** — Llama 3.3 70B via Groq API (free tier)
- ✅ **Layout reasoning** — semantic role detection, aspect ratio math, element positioning
- ✅ **JSON transformation** — full JSON returned and validated on every update
- ✅ **Follow-up instructions** — conversation history passed with each request
- ✅ **Wireframe preview** — scaled visual representation of all layers with layer list

---

## 📝 API Reference

### `POST /api/chat`
```json
{
  "message": "Convert this design to 9:16",
  "layout": { "...currentLayoutJSON": "..." },
  "history": [{ "role": "user", "content": "..." }]
}
```

**Response:**
```json
{
  "updatedLayout": { "...updatedLayoutJSON": "..." },
  "assistantMessage": "Converted to 9:16 (1080×1920px). All elements repositioned."
}
```

### `GET /api/health`
Returns `{ "status": "ok" }` — use to verify the server is running.

---

## 🔑 Environment Variables

Create a `.env` file in the `server/` directory:

```
GROQ_API_KEY=your_groq_api_key_here
PORT=3001
```

> ⚠️ Never commit your `.env` file. It is already listed in `.gitignore`.
