/**
 * Syntax-highlight a JSON string into HTML spans.
 * Returns an array of {type, value} tokens.
 */
export function tokenizeJSON(jsonStr) {
  const tokens = [];
  const regex = /("(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?|[{}[\],])/g;

  let lastIndex = 0;
  let match;

  while ((match = regex.exec(jsonStr)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'whitespace', value: jsonStr.slice(lastIndex, match.index) });
    }

    const val = match[0];
    let type = 'bracket';

    if (/^"/.test(val)) {
      type = /:$/.test(val) ? 'key' : 'string';
    } else if (/true|false/.test(val)) {
      type = 'boolean';
    } else if (/null/.test(val)) {
      type = 'null';
    } else if (!isNaN(val)) {
      type = 'number';
    }

    tokens.push({ type, value: val });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < jsonStr.length) {
    tokens.push({ type: 'whitespace', value: jsonStr.slice(lastIndex) });
  }

  return tokens;
}

export function SyntaxHighlight({ json }) {
  const str = typeof json === 'string' ? json : JSON.stringify(json, null, 2);
  const tokens = tokenizeJSON(str);

  return (
    <pre className="json-viewer m-0 whitespace-pre-wrap break-all">
      {tokens.map((token, i) => {
        if (token.type === 'whitespace') return token.value;
        const cls = {
          key: 'json-key',
          string: 'json-string',
          number: 'json-number',
          boolean: 'json-boolean',
          null: 'json-null',
          bracket: 'json-bracket',
        }[token.type] || '';
        return <span key={i} className={cls}>{token.value}</span>;
      })}
    </pre>
  );
}
