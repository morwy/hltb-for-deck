import localforage from 'localforage';
import { Appearance, normalizeAppearance } from '../appearance';
import type { HLTBBackgroundStyle } from './useStyle';
import { HLTBStats } from './GameInfoData';
import { StatPreferences } from './useStatPreferences';

const database = 'hltb-for-deck';
export const styleKey = 'hltb-style';
export const cleanPositions = ['bottom', 'left', 'right'] as const;
export interface LibraryStylePreferences {
    style: 'default' | 'clean';
    position: typeof cleanPositions[number];
}
export const defaultLibraryStyle: LibraryStylePreferences = {
    style: 'default',
    position: 'bottom',
};
export const backgroundStyleKey = 'hltb-background-style';
export const hideDetailsKey = 'hltb-hide-details';
export const statPreferencesKey = 'hltb-stat-preferences';
export const appearanceKey = 'hltb-appearance';
export const showOnStoreKey = 'hltb-show-on-store';
export const storePlacementKey = 'hltb-store-placement';
export const storePlacements = ['floating', 'inline'] as const;
export type StorePlacement = typeof storePlacements[number];
export const defaultStorePlacement: StorePlacement = 'floating';
export const storePositionKey = 'hltb-store-position';
export const storePositions = [
    'topLeft',
    'topMiddle',
    'topRight',
    'bottomLeft',
    'bottomMiddle',
    'bottomRight',
] as const;
export type StorePosition = typeof storePositions[number];
export const defaultStorePosition: StorePosition = 'bottomLeft';
export const apiBootstrapCacheKey = 'hltb-api-bootstrap';

export interface ApiBootstrapSearchAuth {
    searchUrl: string;
    token: string;
    hpKey?: string;
    hpVal?: string;
}

export interface ApiBootstrapCache {
    searchUrl?: string;
    searchAuth?: ApiBootstrapSearchAuth;
    nextJsKey?: string;
}

localforage.config({
    name: database,
});

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === 'object';
}

function isApiBootstrapSearchAuth(
    value: unknown
): value is ApiBootstrapSearchAuth {
    if (!isRecord(value)) {
        return false;
    }

    return (
        typeof value.searchUrl === 'string' && typeof value.token === 'string'
    );
}

function normalizeApiBootstrapCache(value: unknown): ApiBootstrapCache | null {
    if (!isRecord(value)) {
        return null;
    }

    const normalized: ApiBootstrapCache = {};

    if (typeof value.searchUrl === 'string') {
        normalized.searchUrl = value.searchUrl;
    }

    if (typeof value.nextJsKey === 'string') {
        normalized.nextJsKey = value.nextJsKey;
    }

    if (isApiBootstrapSearchAuth(value.searchAuth)) {
        normalized.searchAuth = {
            searchUrl: value.searchAuth.searchUrl,
            token: value.searchAuth.token,
        };

        if (
            typeof value.searchAuth.hpKey === 'string' &&
            value.searchAuth.hpKey &&
            typeof value.searchAuth.hpVal === 'string' &&
            value.searchAuth.hpVal
        ) {
            normalized.searchAuth.hpKey = value.searchAuth.hpKey;
            normalized.searchAuth.hpVal = value.searchAuth.hpVal;
        }
    }

    return normalized;
}

const cacheListeners = new Map<string, Set<() => void>>();

// Keep the open game page in sync with saved settings.
export function subscribeCache(key: string, listener: () => void): () => void {
    const forKey = cacheListeners.get(key) ?? new Set();
    forKey.add(listener);
    cacheListeners.set(key, forKey);
    return () => {
        forKey.delete(listener);
    };
}

export async function updateCache<T>(key: string, value: T) {
    await localforage.setItem(key, value);
    const forKey = cacheListeners.get(key);
    if (forKey) {
        for (const listener of [...forKey]) listener();
    }
}

export async function getCache<T>(key: string): Promise<T | null> {
    return await localforage.getItem<T>(key);
}

export async function getApiBootstrapCache(): Promise<ApiBootstrapCache | null> {
    const cache = await localforage.getItem<unknown>(apiBootstrapCacheKey);
    if (cache === null) {
        return null;
    }

    const normalized = normalizeApiBootstrapCache(cache);
    if (normalized !== null) {
        return normalized;
    }

    await localforage.removeItem(apiBootstrapCacheKey);
    return null;
}

export async function updateApiBootstrapCache(
    patch: Partial<ApiBootstrapCache>
) {
    const currentCache = (await getApiBootstrapCache()) ?? {};
    const nextCache: ApiBootstrapCache = {
        ...currentCache,
        ...patch,
    };

    await localforage.setItem(apiBootstrapCacheKey, nextCache);
}

export async function clearApiBootstrapCache(
    ...fields: Array<'searchUrl' | 'searchAuth' | 'nextJsKey'>
) {
    if (fields.length === 0) {
        await localforage.removeItem(apiBootstrapCacheKey);
        return;
    }

    const currentCache = await getApiBootstrapCache();
    if (currentCache === null) {
        return;
    }

    const nextCache: ApiBootstrapCache = { ...currentCache };

    for (const field of fields) {
        delete nextCache[field];
    }

    await localforage.setItem(apiBootstrapCacheKey, nextCache);
}

export async function setShowHide(appId: string) {
    const stats = await localforage.getItem<HLTBStats>(appId);
    if (stats) {
        stats.showStats = !stats.showStats;
        await localforage.setItem(appId, stats);
    }
}

export async function getStyle(): Promise<LibraryStylePreferences> {
    const saved = await getCache<unknown>(styleKey);
    if (isRecord(saved)) {
        return {
            style: saved.style === 'clean' ? 'clean' : 'default',
            position:
                cleanPositions.find(
                    (position) => position === saved.position
                ) ?? defaultLibraryStyle.position,
        };
    }

    // Older versions encoded both the style and its position in one string.
    switch (saved) {
        case 'clean':
            return { style: 'clean', position: 'right' };
        case 'clean-left':
            return { style: 'clean', position: 'left' };
        case 'clean-default':
            return { style: 'clean', position: 'bottom' };
        default:
            return defaultLibraryStyle;
    }
}

export async function getBackgroundStyle(): Promise<HLTBBackgroundStyle> {
    const backgroundStyle = await localforage.getItem<unknown>(
        backgroundStyleKey
    );
    return backgroundStyle === 'blur' ? 'blur' : 'default';
}

export async function getAppearance(): Promise<Appearance> {
    const appearance = await localforage.getItem<unknown>(appearanceKey);
    return normalizeAppearance(appearance);
}

export async function getPreference(): Promise<boolean> {
    const hideViewDetails = await localforage.getItem<boolean>(hideDetailsKey);
    return hideViewDetails === null ? false : hideViewDetails;
}

export async function getShowOnStore(): Promise<boolean> {
    const showOnStore = await localforage.getItem<boolean>(showOnStoreKey);
    return typeof showOnStore === 'boolean' ? showOnStore : true;
}

export async function getStorePosition(): Promise<StorePosition> {
    const saved = await getCache<unknown>(storePositionKey);
    return (
        storePositions.find((position) => position === saved) ??
        defaultStorePosition
    );
}

export async function getStorePlacement(): Promise<StorePlacement> {
    const saved = await getCache<unknown>(storePlacementKey);
    return saved === 'inline' ? 'inline' : defaultStorePlacement;
}

export async function getStatPreferences(): Promise<StatPreferences | null> {
    const preferences = await localforage.getItem<StatPreferences>(
        statPreferencesKey
    );
    return preferences;
}

const PREFERENCE_KEYS = [
    styleKey,
    backgroundStyleKey,
    hideDetailsKey,
    statPreferencesKey,
    appearanceKey,
    showOnStoreKey,
    storePlacementKey,
    storePositionKey,
];

export async function clearCache(): Promise<void> {
    const keys = await localforage.keys();
    await Promise.all(
        keys
            .filter((k) => !PREFERENCE_KEYS.includes(k))
            .map((k) => localforage.removeItem(k))
    );
}
