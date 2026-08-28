import React, { useMemo } from 'react';
import katex from 'katex';

/**
 * MathView Component: Renders LaTeX formulas safely using KaTeX
 * @param {string} math - LaTeX formula string
 * @param {boolean} block - Whether to render as display block or inline
 * @param {string} className - Optional styling classes
 */
export default function MathView({ math, block = false, className = '' }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
      });
    } catch (e) {
      console.error('KaTeX rendering error:', e);
      return `<code>${math}</code>`;
    }
  }, [math, block]);

  return (
    <span
      className={`inline-block ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
