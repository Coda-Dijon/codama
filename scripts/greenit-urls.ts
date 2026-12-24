// Liste toutes les pages construites dans dist/, pour l'action GreenIT de la CI. Une nouvelle page est mesurée sans rien changer ici.
//   npm run build:demo && npx tsx scripts/greenit-urls.ts
import { globSync, readFileSync, writeFileSync } from 'node:fs';

const [port = '4179'] = process.argv.slice(2);
const pages = globSync('**/*.html', { cwd: 'dist' }).map((f) => f.replaceAll('\\', '/')).sort();
if (!pages.length) throw new Error('dist/ est vide : lancer « npm run build:demo » avant.');

// Une chaîne JSON est une chaîne YAML valide.
writeFileSync('greenit-urls.yaml', pages.map((file) => {
  const path = `/${file.replace(/index\.html$/, '')}`;
  const title = readFileSync(`dist/${file}`, 'utf8').match(/<title>([^<]*)/)?.[1] ?? '';
  return `- name: ${JSON.stringify(`${title.replaceAll('&#39;', "'").replaceAll('&amp;', '&')} (${path})`)}\n  url: ${JSON.stringify(`http://localhost:${port}${path}`)}\n`;
}).join(''));
console.log(`${pages.length} pages à mesurer, dans greenit-urls.yaml`);
