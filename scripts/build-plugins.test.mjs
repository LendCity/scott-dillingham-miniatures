import assert from 'node:assert/strict';
import { it } from 'node:test';

import { svgoOptimizer } from 'astro/config';
import { compile } from 'tailwindcss';

// Exercise the selector dependencies overridden for SVGO and Typography.
it('inlines CSS on the intended SVG shapes', async () => {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">' +
    '<style>.frame > rect:first-child{fill:#a23}.frame > rect[data-side="right"]{fill:#246}</style>' +
    '<g class="frame"><rect width="5" height="10"/>' +
    '<rect data-side="right" x="5" width="5" height="10"/></g></svg>';
  const optimizer = svgoOptimizer({
    plugins: ['inlineStyles', 'convertStyleToAttrs'],
  });
  const output = await optimizer.optimize(svg, 'frame.svg');
  const fills = Array.from(
    output.matchAll(/<rect\b[^>]*\bfill="([^"]+)"/g),
    (m) => m[1],
  );
  assert.deepEqual(fills, ['#a23', '#246']);
});

it('keeps prose list markers outside the not-prose exclusion', async () => {
  const { build } = await compile(
    '@plugin "@tailwindcss/typography"; @tailwind utilities;',
    {
      loadModule: async (id) => ({
        path: import.meta.resolve(id),
        base: process.cwd(),
        module: (await import(id)).default,
      }),
    },
  );
  const css = build(['prose']);
  assert.match(
    css,
    /:where\(ul > li\):not\([^\n]*not-prose[^\n]*\)::marker\s*\{/,
  );
});
