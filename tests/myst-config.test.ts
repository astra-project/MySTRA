import { afterEach, describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { pageProseOptions } from '../src/myst-config.js';

const roots: string[] = [];

function project(): string {
  const root = mkdtempSync(join(tmpdir(), 'mystra-config-'));
  roots.push(root);
  return root;
}

afterEach(() => {
  while (roots.length) rmSync(roots.pop()!, { recursive: true, force: true });
});

describe('MyST parser settings', () => {
  it('inherits project parser settings and respects a local replacement', () => {
    const root = project();
    const config = join(root, 'myst.yml');
    expect(pageProseOptions(root)).toMatchObject({ strikethrough: false, dollarmath: true });
    writeFileSync(join(root, 'base.yml'),
      'project: {settings: {parser: {strikethrough: "True", dollarmath: false}}}');
    writeFileSync(config, 'extend: base.yml\nproject: {settings: {output_stderr: show}}');
    expect(pageProseOptions(root)).toMatchObject({ strikethrough: true, dollarmath: false });
    writeFileSync(config, 'extend: base.yml\nproject: {settings: {parser: {dollarmath: true}}}');
    expect(pageProseOptions(root)).toMatchObject({ strikethrough: false, dollarmath: true });
    // MyST's alias for the same setting.
    writeFileSync(config, 'project: {settings: {parser: {dollar_math: false}}}');
    expect(pageProseOptions(root).dollarmath).toBe(false);
  });
});

describe('effective MyST math configuration', () => {
  it('follows extend chains with later, project, page, and host overrides', () => {
    const root = project();
    writeFileSync(
      join(root, 'base.yml'),
      `version: 1
project:
  math:
    <<:
      '\\base': '1'
    '\\shared': 'base'
`,
    );
    writeFileSync(
      join(root, 'middle.yml'),
      `version: 1
extends: base.yml
project:
  math:
    '\\middle': '2'
    '\\shared': 'middle'
`,
    );
    writeFileSync(
      join(root, 'myst.yml'),
      `version: 1
extend: [base.yml, middle.yml]
project:
  math:
    '\\project': '3'
    '\\shared': 'project'
`,
    );
    const page = join(root, 'page.md');
    writeFileSync(
      page,
      `---
math:
  '\\page': '4'
  '\\shared': 'page'
---
`,
    );

    expect(pageProseOptions(root, {
      path: page,
      data: { frontmatter: { math: { '\\host': '5', '\\shared': 'host' } } },
    }).macros).toEqual({
      '\\base': { macro: '1' },
      '\\middle': { macro: '2' },
      '\\project': { macro: '3' },
      '\\page': { macro: '4' },
      '\\host': { macro: '5' },
      '\\shared': { macro: 'host' },
    });
  });

  it('uses the remote extension bytes already resolved into MyST cache', () => {
    const root = project();
    const url = 'https://configs.example.test/astra-base.yml';
    const hash = createHash('md5').update(url).digest('hex');
    const cache = join(root, '_build', 'cache');
    mkdirSync(cache, { recursive: true });
    writeFileSync(
      join(cache, `config-item-${hash}.yml`),
      `version: 1
project:
  math:
    '\\remote': '6'
    '\\shared': 'remote'
`,
    );
    writeFileSync(
      join(root, 'myst.yml'),
      `version: 1
extend: ${url}
project:
  math:
    '\\local': '7'
    '\\shared': 'local'
`,
    );

    expect(pageProseOptions(root).macros).toEqual({
      '\\remote': { macro: '6' },
      '\\local': { macro: '7' },
      '\\shared': { macro: 'local' },
    });
  });

  it('honours MyST --config when selecting the root config file', () => {
    const root = project();
    writeFileSync(
      join(root, 'custom.yml'),
      `version: 1
project:
  math:
    '\\custom': '8'
`,
    );
    const original = process.argv;
    process.argv = [
      ...original,
      '--config=ignored.yml',
      '--config',
      'custom.yml',
    ];
    try {
      expect(pageProseOptions(root).macros).toEqual({ '\\custom': { macro: '8' } });
    } finally {
      process.argv = original;
    }
  });
});
