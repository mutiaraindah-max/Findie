import {readFileSync,writeFileSync} from 'node:fs';
const template = readFileSync(new URL('../assets/html/map.html', import.meta.url), 'utf8');
writeFileSync(new URL('../src/components/map-template.ts', import.meta.url),
  '// Generated from assets/html/map.html. Run npm run sync-map after editing HTML.\nexport const MAP_TEMPLATE = '+JSON.stringify(template)+';\n');
