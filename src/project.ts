/** Native SDK boundary for MyST: reports, lookup maps and immutable assets. */
import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { access, mkdir, rename, rm } from 'node:fs/promises';
import { join, resolve as resolvePath } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';
import {
  InvalidAnalysisError,
  indexResolvedAnalysis,
  type Diagnostic,
  type Output,
  type ResolvedAnalysis,
  type ResolvedAnalysisIndex,
  type Result,
  type StatusReport,
} from '@astra-spec/sdk';
import {
  resolve,
  status,
  resultResources,
  type NodeSourceOptions,
} from '@astra-spec/sdk/node';

export interface PublicationResource {
  /** Absolute immutable path supplied to MyST's resource pipeline. */
  path: string;
  /** SHA-256 of the actual content, independent of provenance state. */
  cacheToken: string;
}

export interface ResolvedProject {
  root: string;
  analysis: ResolvedAnalysis;
  status: StatusReport;
  index: ResolvedAnalysisIndex;
  /** Bytes of every result whose output a page can display, by result ID. */
  resources: ReadonlyMap<string, PublicationResource>;
}

/**
 * Whether a page reads and publishes this output's result bytes. `data`
 * outputs are datasets no page displays: their results keep their places in
 * the reports, but their bytes are neither read nor copied into the site.
 */
export function publishesBytes(output: Pick<Output, 'type'>): boolean {
  return output.type !== 'data';
}

/**
 * Keep the first copy of a content-addressed file. A later copy has the same
 * bytes, and MyST names its own static copy from path, size and modification
 * time, so replacing the file would publish every result again on each pass.
 */
async function publishOnce(temporary: string, path: string): Promise<void> {
  try {
    await access(path);
  } catch {
    await rename(temporary, path);
  }
}

/**
 * Resolve, and once more after fetching the history of a one-commit clone
 * (`git clone --depth 1`, as hosted builds and CI checkouts make) that lacks
 * an earlier commit the analysis declares. The history comes without file
 * contents: git fetches those as they are read.
 */
async function resolveWithHistory(
  root: string,
  options: NodeSourceOptions,
): Promise<ResolvedAnalysis> {
  try {
    return await resolve(root, options);
  } catch (error) {
    const missing =
      error instanceof InvalidAnalysisError &&
      error.report.diagnostics.some((issue) => issue.code === 'COMMIT_NOT_FOUND');
    if (!missing || options.offline || !(await fetchHistory(root))) throw error;
    return resolve(root, options);
  }
}

/** Whether a one-commit clone's history was fetched from its remote. */
async function fetchHistory(root: string): Promise<boolean> {
  // As the SDK's own git calls: never wait on a credentials prompt.
  const git = (...args: string[]) =>
    promisify(execFile)('git', ['-C', root, ...args], {
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
      timeout: 300_000,
    });
  try {
    const shallow = await git('rev-parse', '--is-shallow-repository');
    if (shallow.stdout.trim() !== 'true') return false;
    await git('fetch', '--quiet', '--filter=blob:none', '--unshallow');
    return true;
  } catch {
    return false;
  }
}

// Share concurrent page work only. A later document pass resolves again: Git
// HEAD, dirty input bytes, nested repositories and remote caches all affect the
// reports, so filesystem metadata alone is not a sufficient freshness key.
const inFlight = new Map<string, Promise<ResolvedProject>>();

async function resolveFresh(
  root: string,
  options: NodeSourceOptions,
): Promise<ResolvedProject> {
  const analysis = await resolveWithHistory(root, options);
  const report = await status(root, options);
  const index = indexResolvedAnalysis(analysis);
  const resources = new Map<string, PublicationResource>();
  const directory = join(root, '_build', 'astra-resources');
  await mkdir(directory, { recursive: true });
  // The SDK applies the filter before it looks for content, so data files are
  // never opened.
  const filter = (result: Result): boolean => {
    const output = index.elementByRef.get(result.output);
    return output?.collection === 'outputs' && publishesBytes(output.element);
  };
  for await (const resource of resultResources(root, { ...options, filter })) {
    const hash = createHash('sha256');
    const temporary = join(directory, `${randomUUID()}.tmp`);
    try {
      await pipeline(
        resource.chunks(),
        async function* (chunks: AsyncIterable<Uint8Array>) {
          for await (const chunk of chunks) {
            hash.update(chunk);
            yield chunk;
          }
        },
        createWriteStream(temporary, { flags: 'wx' }),
      );
      const cacheToken = hash.digest('hex');
      const output = index.elementByRef.get(resource.result.output);
      const format = output?.collection === 'outputs'
        ? output.element.format
        : 'bin';
      const extension = format.replace(/[^a-zA-Z0-9._-]/g, '_') || 'bin';
      const path = join(directory, `${cacheToken}.${extension}`);
      await publishOnce(temporary, path);
      resources.set(resource.result.id, { path, cacheToken });
    } finally {
      await rm(temporary, { force: true });
    }
  }
  return { root, analysis, status: report, index, resources };
}

export function loadResolvedProject(
  root: string,
  options: NodeSourceOptions = {},
): Promise<ResolvedProject> {
  const normalizedRoot = resolvePath(root);
  const sourceOptions = { ...options };
  const key = JSON.stringify([
    normalizedRoot,
    sourceOptions.offline ?? false,
    sourceOptions.cacheDir,
  ]);
  const existing = inFlight.get(key);
  if (existing) return existing;
  const task = resolveFresh(normalizedRoot, sourceOptions).finally(() => {
    if (inFlight.get(key) === task) inFlight.delete(key);
  });
  inFlight.set(key, task);
  return task;
}

/** Forget concurrent-work entries for an explicit host reset. */
export function clearResolvedProjectCache(): void {
  inFlight.clear();
}

function diagnosticLine(issue: Diagnostic): string {
  const at = issue.location;
  const source = [at.file, at.pointer].filter(Boolean).join(':');
  const position =
    at.line === undefined
      ? ''
      : `:${at.line}${at.column === undefined ? '' : `:${at.column}`}`;
  return `${source}${position} [${issue.code}] ${issue.message}`;
}

export function formatProjectError(error: unknown): string[] {
  if (error instanceof InvalidAnalysisError) {
    return error.report.diagnostics.length
      ? error.report.diagnostics.map(diagnosticLine)
      : [error.message];
  }
  return [error instanceof Error ? error.message : String(error)];
}
