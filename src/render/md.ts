import hljs from 'highlight.js/lib/common';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import { Marked } from 'marked';
import { esc } from '../text.ts';

hljs.registerLanguage('dockerfile', dockerfile);

/** Les langages dont le nom s'affiche au-dessus du code. */
export const LANGUAGES: Record<string, string> = {
  bash: 'Shell', c: 'C', csharp: 'C#', diff: 'Diff', dockerfile: 'Dockerfile', java: 'Java', javascript: 'JavaScript', php: 'PHP', python: 'Python', ruby: 'Ruby', rust: 'Rust', sql: 'SQL', typescript: 'TypeScript',
};

/** Les seules balises que codama.css colore : les autres alourdiraient la page pour rien. */
const COLORED = /hljs-(keyword|meta|selector-tag|built_in|type|title|tag|attr|attribute|string|regexp|char|number|literal|symbol|section|subst|comment|addition|deletion)\b/;
function onlyColored(html: string): string {
  const kept: boolean[] = [];
  return html.replace(/<span class="[^"]*">|<\/span>/g, (tag) => {
    if (tag === '</span>') return kept.pop() ? tag : '';
    kept.push(COLORED.test(tag));
    return kept.at(-1) ? tag : '';
  });
}

/** Coloration au build : aucun JavaScript côté client. */
function code(text: string, lang?: string): string {
  const alias: Record<string, string> = { 'c#': 'csharp', 'c++': 'cpp' };
  const wanted = lang && (alias[lang.toLowerCase()] ?? lang.toLowerCase());
  const language = wanted && hljs.getLanguage(wanted) ? wanted : undefined;
  const name = language && LANGUAGES[language];
  return `${name ? `<p class="lang">${name}</p>` : ''}<pre tabindex="0"><code>${language ? onlyColored(hljs.highlight(text, { language }).value) : esc(text)}</code></pre>\n`;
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
