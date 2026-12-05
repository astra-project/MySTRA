// Exercise the shipped single-file plugin outside this checkout, without Python.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFile, cp, mkdir, mkdtemp, readFile, rm, symlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, delimiter, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

async function checkHtml(root) {
  const { findAstraPublication } = await import('../dist/publication.js');
  const cli = fileURLToPath(import.meta.resolve('mystmd/dist/myst.cjs'));
  const baseUrl = '/reports';
  execFileSync(process.execPath, [cli, 'build', '--html', '--strict'], {
    cwd: root,
    env: { ...process.env, BASE_URL: baseUrl },
    stdio: 'inherit',
  });

  const html = join(root, '_build', 'html');
  const index = await readFile(join(html, 'index.html'), 'utf8');
  const results = await readFile(join(html, 'results', 'index.html'), 'utf8');
  assert.match(index, /The fit is <span\b[^>]*>1\.25<\/span>/);
  assert.ok(index.includes(`href="${baseUrl}/results#fit-results"`));
  assert.ok(results.includes('id="fit-results"'));
  assert.match(results, /<del>preliminary fit<\/del>/);

  for (const page of ['index', 'results']) {
    const { mdast } = JSON.parse(await readFile(join(html, `${page}.json`), 'utf8'));
    const publication = findAstraPublication(mdast);
    assert.equal(publication?.universe, 'universes.baseline', page);
    const url = publication.artifactUrls.get('fit');
    assert.ok(url?.startsWith(`${baseUrl}/`), `missing fit resource on ${page}`);
    const asset = join(html, url.slice(baseUrl.length + 1));
    assert.deepEqual(await readFile(asset), await readFile(join(root, 'results', 'fit.json')));
  }
}

const temporary = await mkdtemp(join(tmpdir(), 'mystra-bundle-'));
const previous = { cwd: process.cwd(), path: process.env.PATH };
try {
  const root = join(temporary, 'analysis');
  // A local `myst` run in the fixture leaves these behind; keep them out of the commit.
  await cp(new URL('../tests/fixtures/report/', import.meta.url), root, {
    recursive: true,
    filter: (path) => !['_build', 'mystra.mjs'].includes(basename(path)),
  });
  for (const args of [['init', '-q'], ['add', '.'], ['-c', 'user.name=MySTRA', '-c', 'user.email=bundle@astra.invalid', 'commit', '-qm', 'fixture']]) {
    execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  }
  const standalone = join(root, 'mystra.mjs');
  await copyFile(new URL('../dist/mystra.mjs', import.meta.url), standalone);
  if (process.argv.includes('--html')) await checkHtml(root);
  if (process.platform !== 'win32') {
    const git = previous.path.split(delimiter).map((folder) => resolve(folder, 'git')).find(existsSync);
    assert.ok(git, 'Git is available');
    const bin = join(temporary, 'bin');
    await mkdir(bin);
    await symlink(git, join(bin, 'git'));
    process.env.PATH = bin;
  }
  process.chdir(root);
  const { default: plugin, loadResolvedProject } = await import(pathToFileURL(standalone).href);
  const project = await loadResolvedProject(root);
  assert.equal(project.analysis.schema_version, 'astra-tools.resolved-analysis.v1');
  const resource = [...project.resources.values()][0];
  assert.deepEqual(JSON.parse(await readFile(resource.path, 'utf8')), { value: 1.25 });
  const role = plugin.roles.find((item) => item.name === 'astra:value');
  const tree = { type: 'root', children: role.run({ body: 'outputs.fit', options: {} }) };
  const file = { path: join(root, 'index.md'), data: {}, message(message) { throw new Error(String(message)); } };
  await plugin.transforms[0].plugin()(tree, file);
  assert.equal(tree.children[0].children[0].value, '1.25');
  const publication = tree.children.find((node) => node.class === 'astra-publication-bundle').data.astraPublication;
  assert.equal(publication.schemaVersion, 'astra-publication-bundle.v2');
  assert.equal(publication.activeAnalysisKey, '');
  assert.equal(publication.universe, 'universes.baseline');
  assert.equal(Object.keys(publication.resources).length, 1);
  console.log('Standalone plugin passed native Git-only resolution and publication smoke.');
} finally {
  process.chdir(previous.cwd);
  process.env.PATH = previous.path;
  await rm(temporary, { recursive: true, force: true });
}
