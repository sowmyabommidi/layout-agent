import React, { useState, useMemo } from 'react';
import { SyntaxHighlight } from '../utils/syntaxHighlight.jsx';

export default function JSONPanel({ layout, previousLayout }) {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState({});

  const jsonStr = useMemo(() => JSON.stringify(layout, null, 2), [layout]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'layout.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const artboardId = layout?.rootNodes?.[0];
  const artboard = layout?.nodes?.[artboardId];
  const nodeCount = artboard?.children?.length || 0;

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-panel)' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Layout JSON
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: 'var(--bg-card)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
          >
            {nodeCount} nodes
          </span>
          {artboard && (
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(108,99,255,0.15)', color: 'var(--accent)', border: '1px solid rgba(108,99,255,0.3)' }}
            >
              {artboard.width}×{artboard.height}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="text-xs px-3 py-1.5 rounded-lg transition-all"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--border-light)')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            ↓ Download
          </button>
          <button
            onClick={handleCopy}
            className="text-xs px-3 py-1.5 rounded-lg transition-all"
            style={{
              background: copied ? 'rgba(34,211,165,0.15)' : 'var(--bg-card)',
              border: `1px solid ${copied ? 'var(--success)' : 'var(--border)'}`,
              color: copied ? 'var(--success)' : 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            {copied ? '✓ Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/* JSON Content */}
      <div className="flex-1 overflow-auto p-4" style={{ background: 'var(--bg-primary)' }}>
        <SyntaxHighlight json={layout} />
      </div>
    </div>
  );
}
