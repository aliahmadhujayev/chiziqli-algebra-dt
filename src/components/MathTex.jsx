import katex from 'katex';

/**
 * KaTeX orqali LaTeX matematik ifodani HTML ga o'girish
 */
export function MathTex({ math = '', block = false, className = '' }) {
  if (!math) return null;

  const html = katex.renderToString(String(math), {
    displayMode: block,
    throwOnError: false,
    strict: false,
  });

  if (block) {
    return (
      <div
        className={`katex-block overflow-x-auto py-1 text-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`katex-inline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Matn ichidagi $...$ va $$...$$ LaTeX formulalarni avtomatik KaTeX ga o'giradi
 */
export function RichMath({ text = '', className = '' }) {
  if (text === null || text === undefined) return null;
  const str = String(text);

  // Agar matnda $ belgisi bo'lmasa, oddiy matn qaytaramiz
  if (!str.includes('$')) {
    return <span className={className}>{str}</span>;
  }

  const tokens = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: str.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ type: 'block', value: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'inline', value: match[2] });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < str.length) {
    tokens.push({ type: 'text', value: str.slice(lastIndex) });
  }

  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (tok.type === 'text') return <span key={i}>{tok.value}</span>;
        if (tok.type === 'block') return <MathTex key={i} math={tok.value} block />;
        return <MathTex key={i} math={tok.value} />;
      })}
    </span>
  );
}
