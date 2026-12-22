import hljs from 'highlight.js/lib/common';
import { Marked } from 'marked';
import { esc } from '../text.ts';

/** Coloration au build : aucun JavaScript côté client. */
export function code(text: string, lang?: string): string {
  const alias: Record<string, string> = { 'c#': 'csharp', 'c++': 'cpp' };
  const wanted = lang && (alias[lang.toLowerCase()] ?? lang.toLowerCase());
  const language = wanted && hljs.getLanguage(wanted) ? wanted : undefined;
  return `<pre tabindex="0"><code>${language ? hljs.highlight(text, { language }).value : esc(text)}</code></pre>\n`;
}

const marked = new Marked({
  renderer: {
    code: ({ text, lang }) => code(text, lang),
    // Le Markdown vient du dépôt, mais on n'y accepte pas de HTML brut.
    html: ({ text }) => esc(text),
    heading({ tokens, depth, text }) {
      return `<h${depth} id="${esc(anchor(text))}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
    },
    link({ href, tokens }) {
      const inner = this.parser.parseInline(tokens);
      return /^(https?:|#|\.{0,2}\/|mailto:)/.test(href) ? `<a href="${esc(href)}">${inner}</a>` : inner;
    },
  },
});

/** Ancre façon GitHub : « Ce qui est public » → « ce-qui-est-public ». */
export const anchor = (text: string) => text.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
export const md = (s: string) => marked.parse(s, { async: false });
export const mdInline = (s: string) => marked.parseInline(s, { async: false });
