import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const dir = 'src/assets/images';
const files = readdirSync(dir).filter((f) => f.endsWith('.svg'));

describe('ilustraciones incluidas', () => {
  it('hay al menos 8 ilustraciones de dinosaurios más la mascota', () => {
    expect(files.filter((f) => f !== 'mascot.svg').length).toBeGreaterThanOrEqual(8);
  });

  it.each(files)('%s es XML válido sin atributos repetidos y con tamaño intrínseco', (f) => {
    const svg = readFileSync(`${dir}/${f}`, 'utf8');
    expect(svg).toMatch(/<svg [^>]*width="\d+" height="\d+"/);
    for (const m of svg.matchAll(/<[a-zA-Z]+\s([^>]*)>/g)) {
      const names = [...m[1].matchAll(/([a-zA-Z:-]+)="/g)].map((x) => x[1]);
      expect(
        names.filter((n, i) => names.indexOf(n) !== i),
        m[0].slice(0, 80),
      ).toEqual([]);
    }
  });
});
