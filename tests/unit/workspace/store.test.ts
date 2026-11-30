import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { WorkspaceStore } from '../../../src/workspace/store';

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe('WorkspaceStore.cwdFor topic fallback (#306)', () => {
  it('falls back from topic scope chatId:threadId to parent group cwd', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'bridge-ws-store-'));
    dirs.push(dir);
    const store = new WorkspaceStore(join(dir, 'workspaces.json'));

    store.setCwd('oc_group_1', '/srv/project-a');
    expect(store.cwdFor('oc_group_1')).toBe('/srv/project-a');
    expect(store.cwdFor('oc_group_1:omt_thread_99')).toBe('/srv/project-a');

    // Explicit per-topic /cd override takes precedence over parent group binding
    store.setCwd('oc_group_1:omt_thread_99', '/srv/project-b');
    expect(store.cwdFor('oc_group_1:omt_thread_99')).toBe('/srv/project-b');
    expect(store.cwdFor('oc_group_1:omt_thread_100')).toBe('/srv/project-a');
    await store.flush();
  });
});
