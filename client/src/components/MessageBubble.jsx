import React from 'react';

export function TypingIndicator() {
  return (
    <div className="flex gap-3 message-enter">
      <div
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
        style={{ background: 'var(--accent)', color: '#fff' }}
      >
        AI
      </div>
      <div
        className="flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-tl-sm"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
      >
        <div className="typing-dot w-2 h-2 rounded-full" style={{ background: 'var(--text-muted)' }} />
        <div className="typing-dot w-2 h-2 rounded-full" style={{ background: 'var(--text-muted)' }} />
        <div className="typing-dot w-2 h-2 rounded-full" style={{ background: 'var(--text-muted)' }} />
      </div>
    </div>
  );
}

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div className={`flex gap-3 message-enter ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
        style={{
          background: isUser ? 'var(--bg-hover)' : isError ? 'var(--error)' : 'var(--accent)',
          border: isUser ? '1px solid var(--border-light)' : 'none',
          color: isUser ? 'var(--text-secondary)' : '#fff',
        }}
      >
        {isUser ? 'U' : isError ? '!' : 'AI'}
      </div>

      {/* Bubble */}
      <div
        className="max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed"
        style={{
          background: isUser
            ? 'var(--accent)'
            : isError
            ? 'rgba(255,107,107,0.1)'
            : 'var(--bg-card)',
          border: isUser
            ? 'none'
            : isError
            ? '1px solid rgba(255,107,107,0.3)'
            : '1px solid var(--border)',
          color: isUser ? '#fff' : isError ? 'var(--error)' : 'var(--text-primary)',
          borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        }}
      >
        {message.content}
      </div>
    </div>
  );
}
