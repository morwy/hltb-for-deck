import { useState, useEffect } from 'react';
import { EMPTY_STAT } from '../utils';
import { HLTBStats } from './GameInfoData';
import { getCache, updateCache } from './Cache';
import { fetchHltbGameStats } from './HltbApi';

// Version 2 uses stricter game matching when it refreshes older stats.
const statsVersion = 2;
const pendingLookups = new Map<number, Promise<HLTBStats | null>>();
const hourInMs = 60 * 60 * 1000;
const weekInHours = 7 * 24;
const monthInHours = 30 * 24;

function hasVersionChanged(cache: HLTBStats) {
    return cache.version !== statsVersion;
}

function getCachedGameId(cache: HLTBStats | null) {
    return !cache || hasVersionChanged(cache) ? undefined : cache?.gameId;
}

function needCacheUpdate(cache: HLTBStats, steamAppId?: number) {
    const now = Date.now();
    const cacheAgeHours =
        Math.abs(now - cache.lastUpdatedAt.getTime()) / hourInMs;
    if (hasVersionChanged(cache)) {
        // Version 1 keeps the original window before running the newer matcher.
        return cache.version !== 1 || cacheAgeHours > 12;
    }

    const overview =
        steamAppId === undefined
            ? undefined
            : window.appStore?.GetAppOverviewByAppID?.(steamAppId);
    const releaseDate =
        overview?.rt_steam_release_date ||
        overview?.rt_original_release_date ||
        0;
    const releaseAgeHours = (now - releaseDate * 1000) / hourInMs;
    const hasReleaseDate = releaseDate > 0 && releaseAgeHours >= 0;
    const isRecentRelease = hasReleaseDate && releaseAgeHours <= monthInHours;
    const hasAllStats = [
        cache.mainStat,
        cache.mainPlusStat,
        cache.completeStat,
        cache.allStylesStat,
    ].every((stat) => stat && stat !== EMPTY_STAT);

    if (hasAllStats) {
        return cacheAgeHours > (isRecentRelease ? weekInHours : monthInHours);
    }

    const isOlderRelease = hasReleaseDate && !isRecentRelease;
    return cacheAgeHours > (isOlderRelease ? weekInHours : 12);
}

// Returns cached stats while they're fresh, otherwise fetches and caches them.
// Returns null if nothing fresh is cached and the fetch fails.
export function getHltbStats(
    appId: number,
    appName: string,
    isSteamGame: boolean
): Promise<HLTBStats | null> {
    const pending = pendingLookups.get(appId);
    if (pending) return pending;

    const lookup = loadHltbStats(appId, appName, isSteamGame).finally(() => {
        pendingLookups.delete(appId);
    });
    pendingLookups.set(appId, lookup);
    return lookup;
}

async function loadHltbStats(
    appId: number,
    appName: string,
    isSteamGame: boolean
): Promise<HLTBStats | null> {
    const steamAppId = isSteamGame ? appId : undefined;
    const cache = await getCache<HLTBStats>(`${appId}`);
    if (cache && !needCacheUpdate(cache, steamAppId)) {
        return cache;
    }

    console.log(`Getting HLTB data for ${appId} and "${appName}".`);
    const hltbGameStats = await fetchHltbGameStats(
        appName,
        steamAppId,
        getCachedGameId(cache)
    );
    if (!hltbGameStats) {
        return null;
    }

    const newStats = {
        ...hltbGameStats,
        ...{
            showStats: cache?.showStats ?? true,
            version: statsVersion,
        },
    };
    await updateCache(`${appId}`, newStats).catch((error) =>
        console.error('HLTB - failed to cache game stats:', error)
    );
    console.log(
        `HLTB data updated for ${appId}. Using HLTB game id ${hltbGameStats.gameId}.`
    );
    return newStats;
}

// Hook to get data from HLTB
function useHltb(appId: number, appName: string, isSteamGame: boolean) {
    const [stats, setStats] = useState<HLTBStats>({
        mainStat: '--',
        mainPlusStat: '--',
        completeStat: '--',
        allStylesStat: '--',
        gameId: undefined,
        lastUpdatedAt: new Date(),
        showStats: true,
        version: statsVersion,
    });

    useEffect(() => {
        const getData = async () => {
            const newStats = await getHltbStats(appId, appName, isSteamGame);
            if (newStats) {
                setStats(newStats);
            }
        };
        if (appId) {
            getData().catch(console.error);
        }
    }, [appId]);

    return {
        ...stats,
    };
}

export default useHltb;
