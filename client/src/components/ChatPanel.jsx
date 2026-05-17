import React, { useRef, useEffect, useState } from 'react';
import MessageBubble, { TypingIndicator } from './MessageBubble.jsx';

const SUGGESTED_PROMPTS = [
  'Convert this design to 9:16',
  'Move the headline to the top',
  'Keep the product large',
  'Make the headline smaller',
  'Move the offer badge higher',
  'Make the discount badge bigger',
];

export default function ChatPanel({ messages, isLoading, onSend }) {
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-panel)' }}>
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
          style={{ background: 'var(--accent)', color: '#fff' }}
        >
          AI
        </div>
        <div>
          <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Layout Agent
          </div>
          <div className="text-xs" style={{ color: 'var(--success)' }}>
            ● Online
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {isEmpty && (
          <div className="flex flex-col items-center justify-center h-full gap-6 py-8">
            <div className="text-center">
              <div className="text-4xl mb-3">🎨</div>
              <div className="text-base font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                Layout Agent Ready
              </div>
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Ask me to transform your design layout
              </div>
            </div>

            <div className="w-full">
              <div className="text-xs mb-2 font-medium" style={{ color: 'var(--text-muted)' }}>
                SUGGESTED PROMPTS
              </div>
              <div className="flex flex-col gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => onSend(prompt)}
                    disabled={isLoading}
                    className="text-left text-sm px-3 py-2.5 rounded-xl transition-all"
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--accent)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--border)';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}

        {isLoading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 p-4" style={{ borderTop: '1px solid var(--border)' }}>
        <div
          className="flex gap-2 items-end rounded-2xl p-2"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
            onKeyDown={handleKeyDown}
            placeholder="Describe a layout change…"
            rows={1}
            disabled={isLoading}
            className="flex-1 resize-none bg-transparent outline-none text-sm leading-relaxed px-2"
            style={{
              color: 'var(--text-primary)',
              minHeight: 36,
              maxHeight: 120,
              caretColor: 'var(--accent)',
            }}
          />
          <button
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all"
            style={{
              background: input.trim() && !isLoading ? 'var(--accent)' : 'var(--bg-hover)',
              cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
              opacity: input.trim() && !isLoading ? 1 : 0.5,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        <div className="text-xs mt-2 text-center" style={{ color: 'var(--text-muted)' }}>
          Enter to send · Shift+Enter for new line
        </div>
      </div>
    </div>
  );
}
