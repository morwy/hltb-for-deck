import { DOMParser } from 'linkedom';

let mockRequestCount: number;
let mockRequestDeadline: AbortSignal;

// Replace Decky's transport with real HTTP; no HLTB responses are mocked.
jest.mock('@decky/api', () => {
    return {
        fetchNoCors: async (url: string, init: RequestInit = {}) => {
            if (++mockRequestCount > 8) {
                throw new Error('HLTB check exceeded its eight-request limit');
            }

            const headers = new Headers(init.headers);
            // Decky's proxy supplies its own user agent when none is specified.
            if (!headers.has('User-Agent')) {
                headers.set('User-Agent', 'Decky/CI (https://decky.xyz)');
            }

            const response = await fetch(url, {
                ...init,
                headers,
                signal: mockRequestDeadline,
            });
            console.log(
                `${init.method ?? 'GET'} ${new URL(url).pathname}: ${
                    response.status
                }`
            );
            return response;
        },
    };
});

// Start with empty storage, keeping the plugin's cache code in the lookup.
jest.mock('localforage', () => {
    const items = new Map<string, unknown>();
    return {
        config: () => {},
        getItem: async (key: string) => items.get(key) ?? null,
        setItem: async (key: string, value: unknown) => {
            items.set(key, value);
            return value;
        },
        removeItem: async (key: string) => {
            items.delete(key);
        },
    };
});

import { fetchHltbGameStats } from '../src/hooks/HltbApi';

beforeAll(() => {
    Object.defineProperty(globalThis, 'DOMParser', { value: DOMParser });
});

beforeEach(() => {
    mockRequestCount = 0;
    mockRequestDeadline = AbortSignal.timeout(45_000);
});

test('loads Portal 2 stats from the live HLTB API', async () => {
    const stats = await fetchHltbGameStats('Portal 2', 620);
    expect(stats?.gameId).toBe(7231);

    for (const value of [
        stats?.mainStat,
        stats?.mainPlusStat,
        stats?.completeStat,
        stats?.allStylesStat,
    ]) {
        expect(Number.isFinite(Number(value))).toBe(true);
        expect(Number(value)).toBeGreaterThan(0);
    }
}, 60_000);

test('matches Director’s Cut by its alternate Steam app ID', async () => {
    const stats = await fetchHltbGameStats(
        "Broken Sword: Director's Cut",
        57640
    );
    expect(stats?.gameId).toBe(1338);
}, 60_000);
