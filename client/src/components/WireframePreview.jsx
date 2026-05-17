import React, { useMemo } from 'react';

const PREVIEW_SIZE = 320;

export default function WireframePreview({ layout }) {
  const artboardId = layout?.rootNodes?.[0];
  const artboard = layout?.nodes?.[artboardId];

  const { scaleX, scaleY, previewW, previewH, nodes } = useMemo(() => {
    if (!artboard) return { scaleX: 1, scaleY: 1, previewW: PREVIEW_SIZE, previewH: PREVIEW_SIZE, nodes: [] };

    const aw = artboard.width;
    const ah = artboard.height;
    const aspect = ah / aw;
    const previewW = PREVIEW_SIZE;
    const previewH = Math.round(PREVIEW_SIZE * aspect);
    const scaleX = previewW / aw;
    const scaleY = previewH / ah;

    const nodes = (artboard.children || [])
      .map((id) => layout.nodes[id])
      .filter(Boolean)
      .filter((n) => n.type !== 'artboard');

    return { scaleX, scaleY, previewW, previewH, nodes };
  }, [layout, artboard]);

  if (!artboard) return null;

  const getNodeStyle = (node) => {
    const x = node.x * scaleX;
    const y = node.y * scaleY;
    const w = node.width * scaleX;
    const h = node.height * scaleY;
    return { left: x, top: y, width: w, height: h };
  };

  const getNodeColor = (node) => {
    if (node.type === 'image' && node.name === 'Background.png') return 'rgba(108,99,255,0.15)';
    if (node.type === 'image' && node.name === 'Product.png') return 'rgba(108,99,255,0.35)';
    if (node.type === 'image') return 'rgba(150,150,180,0.2)';
    if (node.type === 'shape') {
      const fill = node.style?.visual?.fill?.value;
      return fill || 'rgba(244,207,27,0.6)';
    }
    return 'rgba(255,255,255,0.08)';
  };

  const getLabel = (node) => {
    if (node.type === 'text') return node.data?.content?.split('\n')[0]?.slice(0, 20) || 'Text';
    if (node.type === 'image') return node.name?.replace('.png', '') || 'Image';
    if (node.type === 'shape') return node.data?.shapeType || 'Shape';
    return '';
  };

  const isCircle = (node) => node.type === 'shape' && node.data?.shapeType === 'circle';

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="relative overflow-hidden"
        style={{
          width: previewW,
          height: previewH,
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          border: '1px solid var(--border)',
          borderRadius: 8,
        }}
      >
        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        {nodes.map((node) => {
          const style = getNodeStyle(node);
          const color = getNodeColor(node);
          const label = getLabel(node);
          const circle = isCircle(node);

          if (node.type === 'image' && node.name === 'Background.png') {
            return (
              <div
                key={node.id}
                className="absolute"
                style={{
                  ...style,
                  background: color,
                  border: '1px dashed rgba(108,99,255,0.3)',
                }}
              />
            );
          }

          if (node.type === 'image' && node.name === 'Product.png') {
            return (
              <div
                key={node.id}
                className="absolute flex items-center justify-center"
                style={{
                  ...style,
                  background: 'rgba(108,99,255,0.2)',
                  border: '1px solid rgba(108,99,255,0.5)',
                  borderRadius: 4,
                }}
              >
                <span style={{ fontSize: Math.min(style.height * 0.18, 9), color: 'rgba(108,99,255,0.9)', fontWeight: 600 }}>
                  PRODUCT
                </span>
              </div>
            );
          }

          if (node.type === 'image') {
            return (
              <div
                key={node.id}
                className="absolute"
                style={{
                  ...style,
                  background: color,
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 2,
                }}
              />
            );
          }

          if (node.type === 'text') {
            const fs = (node.style?.visual?.fontSize || 16) * scaleX;
            return (
              <div
                key={node.id}
                className="absolute overflow-hidden"
                style={{
                  ...style,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    fontSize: Math.max(Math.min(fs, style.height * 0.8), 5),
                    fontWeight: node.style?.visual?.fontWeight || 400,
                    fontStyle: node.style?.visual?.fontStyle || 'normal',
                    color: 'rgba(255,255,255,0.85)',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                  }}
                >
                  {label}
                </span>
              </div>
            );
          }

          if (node.type === 'shape') {
            return (
              <div
                key={node.id}
                className="absolute flex items-center justify-center"
                style={{
                  ...style,
                  background: color,
                  borderRadius: circle ? '50%' : 4,
                  border: `1px solid ${color}`,
                }}
              />
            );
          }

          return null;
        })}
      </div>

      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
        {artboard.width} × {artboard.height}px · {artboard.data?.preset || 'custom'}
      </div>
    </div>
  );
}
