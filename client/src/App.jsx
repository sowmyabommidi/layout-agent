import React, { useState, useCallback } from 'react';
import axios from 'axios';
import ChatPanel from './components/ChatPanel.jsx';
import JSONPanel from './components/JSONPanel.jsx';
import WireframePreview from './components/WireframePreview.jsx';
import initialLayout from './data/initialLayout.json';

const API_URL = '/api/chat';

export default function App() {
  const [layout, setLayout] = useState(initialLayout);
  const [previousLayout, setPreviousLayout] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('json'); // 'json' | 'preview'
  const [historyStack, setHistoryStack] = useState([initialLayout]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const handleSend = useCallback(async (userMessage) => {
    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const history = newMessages.slice(0, -1).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await axios.post(API_URL, {
        message: userMessage,
        layout,
        history,
      });

      const { updatedLayout, assistantMessage } = response.data;

      // Save to history
      const newStack = historyStack.slice(0, historyIndex + 1);
      newStack.push(updatedLayout);
      setHistoryStack(newStack);
      setHistoryIndex(newStack.length - 1);

      setPreviousLayout(layout);
      setLayout(updatedLayout);
      setMessages([
        ...newMessages,
        { role: 'assistant', content: assistantMessage },
      ]);
    } catch (error) {
      const errorMsg =
        error.response?.data?.error ||
        error.message ||
        'Something went wrong. Please try again.';
      setMessages([
        ...newMessages,
        { role: 'assistant', content: `Error: ${errorMsg}`, isError: true },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [layout, messages, historyStack, historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setPreviousLayout(layout);
      setLayout(historyStack[newIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < historyStack.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setLayout(historyStack[newIndex]);
    }
  };

  const handleReset = () => {
    setLayout(initialLayout);
    setPreviousLayout(null);
    setMessages([]);
    setHistoryStack([initialLayout]);
    setHistoryIndex(0);
  };

  const artboard = layout?.nodes?.[layout?.rootNodes?.[0]];

  return (
    <div className="flex flex-col h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Top Bar */}
      <header
        className="flex items-center justify-between px-6 py-3 flex-shrink-0"
        style={{
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border)',
          height: 56,
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm"
            style={{ background: 'var(--accent)', color: '#fff' }}
          >
            C
          </div>
          <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
            Compra Layout Agent
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--accent)', border: '1px solid rgba(108,99,255,0.3)' }}
          >
            AI-Powered
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Undo/Redo */}
          <button
            onClick={handleUndo}
            disabled={historyIndex === 0}
            title="Undo"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: historyIndex === 0 ? 'var(--text-muted)' : 'var(--text-secondary)',
              cursor: historyIndex === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            ↩
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex === historyStack.length - 1}
            title="Redo"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: historyIndex === historyStack.length - 1 ? 'var(--text-muted)' : 'var(--text-secondary)',
              cursor: historyIndex === historyStack.length - 1 ? 'not-allowed' : 'pointer',
            }}
          >
            ↪
          </button>

          {/* Reset */}
          <button
            onClick={handleReset}
            className="text-xs px-3 py-1.5 rounded-lg transition-all"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--error)';
              e.currentTarget.style.color = 'var(--error)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            Reset
          </button>

          {/* Artboard info */}
          {artboard && (
            <div
              className="text-xs px-3 py-1.5 rounded-lg"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                color: 'var(--text-muted)',
              }}
            >
              {artboard.width} × {artboard.height} · {artboard.data?.preset}
            </div>
          )}
        </div>
      </header>

      {/* Main layout: Chat | Right Panel */}
      <div className="flex flex-1 min-h-0">
        {/* Chat Panel — left */}
        <div
          className="flex-shrink-0"
          style={{ width: 380, borderRight: '1px solid var(--border)' }}
        >
          <ChatPanel
            messages={messages}
            isLoading={isLoading}
            onSend={handleSend}
          />
        </div>

        {/* Right panel: Tabs + content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Tab bar */}
          <div
            className="flex items-center gap-1 px-4 py-2 flex-shrink-0"
            style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}
          >
            {['json', 'preview'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="text-xs px-4 py-2 rounded-lg font-medium transition-all capitalize"
                style={{
                  background: activeTab === tab ? 'var(--accent)' : 'transparent',
                  color: activeTab === tab ? '#fff' : 'var(--text-muted)',
                  cursor: 'pointer',
                  border: 'none',
                }}
              >
                {tab === 'json' ? '{ } JSON' : '⬡ Wireframe'}
              </button>
            ))}

            {previousLayout && (
              <span
                className="ml-auto text-xs px-2 py-1 rounded-full"
                style={{
                  background: 'rgba(34,211,165,0.1)',
                  border: '1px solid rgba(34,211,165,0.3)',
                  color: 'var(--success)',
                }}
              >
                ✓ Updated
              </span>
            )}
          </div>

          {/* Tab content */}
          <div className="flex-1 min-h-0">
            {activeTab === 'json' ? (
              <JSONPanel layout={layout} previousLayout={previousLayout} />
            ) : (
              <div
                className="h-full flex flex-col items-center justify-center gap-6 overflow-auto p-8"
                style={{ background: 'var(--bg-primary)' }}
              >
                <WireframePreview layout={layout} />

                {/* Layer list */}
                <div
                  className="w-full max-w-sm rounded-xl overflow-hidden"
                  style={{ border: '1px solid var(--border)' }}
                >
                  <div
                    className="px-4 py-2 text-xs font-semibold"
                    style={{
                      background: 'var(--bg-panel)',
                      borderBottom: '1px solid var(--border)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    LAYERS
                  </div>
                  <div style={{ background: 'var(--bg-card)' }}>
                    {(artboard?.children || []).map((id) => {
                      const node = layout.nodes[id];
                      if (!node) return null;
                      const icon =
                        node.type === 'image' ? '🖼' :
                        node.type === 'text' ? 'T' :
                        node.type === 'shape' ? '○' : '□';
                      return (
                        <div
                          key={id}
                          className="flex items-center gap-2 px-4 py-2 text-xs"
                          style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                        >
                          <span className="w-5 text-center">{icon}</span>
                          <span className="flex-1 truncate">{node.name}</span>
                          <span style={{ color: 'var(--text-muted)' }}>
                            {Math.round(node.width)}×{Math.round(node.height)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
