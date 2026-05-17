require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

function resizeArtboard(layout, newWidth, newHeight) {
  const updated = JSON.parse(JSON.stringify(layout));
  const artboardId = updated.rootNodes[0];
  const artboard = updated.nodes[artboardId];
  artboard.width = newWidth;
  artboard.height = newHeight;
  (artboard.children || []).forEach((childId) => {
    const node = updated.nodes[childId];
    if (!node) return;
    node.x = node.nx * newWidth;
    node.y = node.ny * newHeight;
    node.width = node.nw * newWidth;
    node.height = node.nh * newHeight;
    if (node.fontSizeRatio) {
      node.style.visual.fontSize = Math.round(node.fontSizeRatio * newWidth);
    }
  });
  return updated;
}

function validateLayout(layout) {
  if (!layout || typeof layout !== 'object') return false;
  if (!layout.rootNodes || !Array.isArray(layout.rootNodes)) return false;
  if (!layout.nodes || typeof layout.nodes !== 'object') return false;
  return !!layout.nodes[layout.rootNodes[0]];
}

// Ultra-minimal layout summary for LLM
function summarizeLayout(layout) {
  const artboardId = layout.rootNodes[0];
  const artboard = layout.nodes[artboardId];
  const lines = [`Canvas: ${artboard.width}x${artboard.height}`];
  (artboard.children || []).forEach((id) => {
    const n = layout.nodes[id];
    if (!n) return;
    const label = n.type === 'text' ? `"${(n.data?.content || '').replace(/\n/g,' ').slice(0,30)}"` : n.name;
    const fs = n.style?.visual?.fontSize ? ` fs:${n.style.visual.fontSize}` : '';
    lines.push(`${id}|${n.type}|${label}|x:${Math.round(n.x)},y:${Math.round(n.y)},w:${Math.round(n.width)},h:${Math.round(n.height)},nx:${n.nx.toFixed(3)},ny:${n.ny.toFixed(3)},nw:${n.nw.toFixed(3)},nh:${n.nh.toFixed(3)}${fs}`);
  });
  return lines.join('\n');
}

function applyChangesToLayout(originalLayout, changes) {
  const updated = JSON.parse(JSON.stringify(originalLayout));
  const artboardId = updated.rootNodes[0];
  const artboard = updated.nodes[artboardId];
  if (changes.artboard) {
    if (changes.artboard.width) artboard.width = changes.artboard.width;
    if (changes.artboard.height) artboard.height = changes.artboard.height;
  }
  if (changes.nodes) {
    Object.keys(changes.nodes).forEach((id) => {
      if (!updated.nodes[id]) return;
      const c = changes.nodes[id];
      const node = updated.nodes[id];
      if (c.x !== undefined) node.x = c.x;
      if (c.y !== undefined) node.y = c.y;
      if (c.width !== undefined) node.width = c.width;
      if (c.height !== undefined) node.height = c.height;
      if (c.nx !== undefined) node.nx = c.nx;
      if (c.ny !== undefined) node.ny = c.ny;
      if (c.nw !== undefined) node.nw = c.nw;
      if (c.nh !== undefined) node.nh = c.nh;
      if (c.fontSize !== undefined) {
        node.style.visual.fontSize = c.fontSize;
        node.fontSizeRatio = c.fontSize / artboard.width;
      }
    });
  }
  return updated;
}

function buildPrompt(layout, message, history) {
  const summary = summarizeLayout(layout);
  const artboardId = layout.rootNodes[0];
  const artboard = layout.nodes[artboardId];
  const W = artboard.width;
  const H = artboard.height;

  const historyText = history.slice(-4).map(h => `${h.role}: ${h.content}`).join('\n');

  return `You are a layout agent. Layout uses normalized coords (nx,ny,nw,nh are 0-1 fractions of canvas).

LAYOUT:
${summary}

RULES:
- Move to top: ny=0.02, y=ny*${H}
- Move higher: subtract 0.1 from ny, y=ny*${H}
- Larger: multiply nw,nh by 1.3, update w=nw*${W}, h=nh*${H}
- Smaller: multiply nw,nh by 0.75, update w=nw*${W}, h=nh*${H}
- fontSize smaller: multiply by 0.75
- Always keep nx=x/${W}, ny=y/${H}, nw=w/${W}, nh=h/${H} in sync

${historyText ? `HISTORY:\n${historyText}\n` : ''}
INSTRUCTION: ${message}

Reply ONLY with this JSON (only changed nodes):
{"artboard":{"width":${W},"height":${H}},"nodes":{"NODE_ID":{"x":0,"y":0,"width":0,"height":0,"nx":0,"ny":0,"nw":0,"nh":0}},"message":"explanation"}`;
}

app.post('/api/chat', async (req, res) => {
  try {
    const { message, layout, history = [] } = req.body;
    if (!message || !layout) return res.status(400).json({ error: 'message and layout required' });

    // Deterministic aspect ratio
    const aspectMatch = message.match(/\b(9:16|16:9|1:1|4:5|4:3|3:4)\b/i);
    let workingLayout = layout;
    if (aspectMatch) {
      const ratioMap = {'9:16':[1080,1920],'16:9':[1920,1080],'1:1':[1080,1080],'4:5':[1080,1350],'4:3':[1080,810],'3:4':[1080,1440]};
      const [newW, newH] = ratioMap[aspectMatch[1]];
      workingLayout = resizeArtboard(layout, newW, newH);

      // For pure aspect ratio, return immediately without LLM
      return res.json({
        updatedLayout: workingLayout,
        assistantMessage: `Converted to ${aspectMatch[1]} (${ratioMap[aspectMatch[1]][0]}×${ratioMap[aspectMatch[1]][1]}px). All elements repositioned.`,
      });
    }

    const prompt = buildPrompt(workingLayout, message, history);

    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 800,
        temperature: 0.1,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error('Groq error:', errText);
      return res.status(500).json({ error: `Groq API error: ${errText}` });
    }

    const groqData = await groqResponse.json();
    const rawText = groqData.choices?.[0]?.message?.content || '';

    let parsed;
    try {
      const cleaned = rawText.replace(/^```json\s*/i,'').replace(/^```\s*/i,'').replace(/```\s*$/i,'').trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try { parsed = JSON.parse(jsonMatch[0]); }
        catch (e2) { return res.status(500).json({ error: 'Failed to parse response', raw: rawText.slice(0,200) }); }
      } else {
        return res.status(500).json({ error: 'No JSON in response', raw: rawText.slice(0,200) });
      }
    }

    const updatedLayout = applyChangesToLayout(workingLayout, parsed);
    if (!validateLayout(updatedLayout)) return res.status(500).json({ error: 'Invalid layout after update' });

    res.json({
      updatedLayout,
      assistantMessage: parsed.message || 'Layout updated!',
    });

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Layout Agent server running on port ${PORT}`));