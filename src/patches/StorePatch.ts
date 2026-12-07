// Shows the HLTB bar on Steam store game pages in Game Mode.
//
// The store is a separate browser tab, not part of Steam's React UI. This
// watches Steam's router for the store route, connects to the store tab through
// the CEF debugger that Decky itself runs on, and shows the box over the game page.
//
// Everything that keeps running (socket, timers) belongs to one StoreSession,
// which only exists while the store is open and is disposed on leaving it.

import { fetchNoCors } from '@decky/api';
import { findModuleExport, Navigation, Router } from '@decky/ui';
import { STORE_BAR_CSS } from '../components/GameStats/style';
import {
    getPreference,
    getShowOnStore,
    getStatPreferences,
    getStorePlacement,
    getStorePosition,
    hideDetailsKey,
    showOnStoreKey,
    statPreferencesKey,
    storePlacementKey,
    storePositionKey,
    subscribeCache,
} from '../hooks/Cache';
import { fetchSteamAppDetails } from '../hooks/HltbApi';
import { getHltbStats } from '../hooks/useHltb';
import { translate } from '../hooks/useLocalization';
import {
    hasAnyStat,
    isSteamGameType,
    normalize,
    parseStoreAppId,
} from '../utils';
import {
    showStoreBox,
    removeStoreBox,
    StoreBoxPayload,
    StoreBoxRow,
} from './storeBox';

const STORE_ROUTE = '/steamweb';
const DEBUGGER_PORT = 8080;
const DEBUGGER_TABS_URL = `http://localhost:${DEBUGGER_PORT}/json`;
const DEBUGGER_HOSTS = ['localhost', '127.0.0.1', '[::1]'];
const STORE_ORIGIN = 'https://store.steampowered.com';
const STORE_BOX_ID = 'hltb-for-deck-store';
const REMOVE_STORE_BOX = `(${removeStoreBox})(${JSON.stringify(
    STORE_BOX_ID
)}, ${JSON.stringify(STORE_ORIGIN)})`;
const DETAILS_BUTTON_BINDING = 'hltbForDeckOpenDetails';
// Steam can jump to the store front page right after opening the store,
// so give the tab a moment before reading its URL.
const INITIAL_CONNECT_DELAY_MS = 1000;
const MAX_RETRY_DELAY_MS = 5000;
const STORE_BOX_UPDATE_DELAY_MS = 150;
// The same app types the library shows stats for.
const STORE_GAME_TYPES = new Set(['game', 'demo']);

interface RouterLocation {
    pathname?: string;
}

interface RouterHistory {
    location?: RouterLocation;
    listen(listener: (location: RouterLocation) => void): () => void;
}

interface DebuggerTab {
    url: string;
    webSocketDebuggerUrl: string;
}

interface StoreGame {
    name: string;
}

// Name lookups for this plugin run. null means "not a game", so we don't ask
// Steam again. Failed lookups aren't stored and are retried on the next visit.
const storeGames = new Map<number, StoreGame | null>();

function findRouterHistory(): RouterHistory | null {
    try {
        const mainWindow = Router?.WindowStore?.GamepadUIMainWindowInstance as
            | { m_history?: RouterHistory }
            | undefined;
        if (typeof mainWindow?.m_history?.listen === 'function') {
            return mainWindow.m_history;
        }

        return (
            findModuleExport(
                (owner) =>
                    typeof owner?.m_history?.listen === 'function' &&
                    typeof owner.m_history.location?.pathname === 'string'
            )?.m_history ?? null
        );
    } catch (error) {
        console.error('HLTB - failed to find router history:', error);
        return null;
    }
}

function isStoreDebuggerTab(tab: any): tab is DebuggerTab {
    return (
        tab?.type === 'page' &&
        typeof tab.id === 'string' &&
        /^[\w-]+$/.test(tab.id) &&
        typeof tab.url === 'string' &&
        tab.url.startsWith(`${STORE_ORIGIN}/`) &&
        DEBUGGER_HOSTS.some(
            (host) =>
                tab.webSocketDebuggerUrl ===
                `ws://${host}:${DEBUGGER_PORT}/devtools/page/${tab.id}`
        )
    );
}

async function resolveStoreGame(appId: number): Promise<StoreGame | null> {
    if (storeGames.has(appId)) {
        return storeGames.get(appId) ?? null;
    }

    // Free for games in the library.
    const overview = window.appStore?.GetAppOverviewByAppID(appId);
    if (overview?.display_name) {
        const game = isSteamGameType(overview.app_type)
            ? { name: normalize(overview.display_name) }
            : null;
        storeGames.set(appId, game);
        return game;
    }

    // Games you don't own have no overview, so ask the Steam store.
    const details = await fetchSteamAppDetails(appId);
    if (!details) {
        return null;
    }

    const game = STORE_GAME_TYPES.has(details.type)
        ? { name: details.name }
        : null;
    storeGames.set(appId, game);
    return game;
}

async function buildStoreBoxPayload(
    appId: number
): Promise<StoreBoxPayload | null> {
    const game = await resolveStoreGame(appId);
    if (!game) {
        return null;
    }

    const stats = await getHltbStats(appId, game.name, true);
    if (!stats || !stats.showStats || !hasAnyStat(stats)) {
        return null;
    }

    const [preferences, hideDetails, placement, position] = await Promise.all([
        getStatPreferences(),
        getPreference(),
        getStorePlacement(),
        getStorePosition(),
    ]);
    const hours = translate('hours');
    const rows: StoreBoxRow[] = [];
    if (preferences?.showMain ?? true) {
        rows.push({
            value: `${stats.mainStat} ${hours}`,
            label: translate('mainStory'),
        });
    }
    if (preferences?.showMainPlus ?? true) {
        rows.push({
            value: `${stats.mainPlusStat} ${hours}`,
            label: translate('mainPlusExtras'),
        });
    }
    if (preferences?.showComplete ?? true) {
        rows.push({
            value: `${stats.completeStat} ${hours}`,
            label: translate('completionist'),
        });
    }
    if (preferences?.showAllStyles ?? true) {
        rows.push({
            value: `${stats.allStylesStat} ${hours}`,
            label: translate('allStyles'),
        });
    }

    const viewDetails =
        stats.gameId && !hideDetails
            ? { label: translate('viewDetails'), gameId: stats.gameId }
            : null;
    if (rows.length === 0 && !viewDetails) {
        return null;
    }

    return {
        id: STORE_BOX_ID,
        appId,
        detailsBinding: DETAILS_BUTTON_BINDING,
        placement,
        position,
        css: STORE_BAR_CSS,
        rows,
        viewDetails,
    };
}

function openHltbGamePage(payload: unknown) {
    if (typeof payload === 'string' && /^\d+$/.test(payload)) {
        Navigation.NavigateToExternalWeb(
            `https://howlongtobeat.com/game/${payload}`
        );
    }
}

class StoreSession {
    private socket: WebSocket | null = null;
    private readonly timers = new Set<ReturnType<typeof setTimeout>>();
    private retryDelayMs = INITIAL_CONNECT_DELAY_MS;
    private disposed = false;
    private messageId = 0;
    private mainFrameId: string | null = null;
    private appId: number | null = null;
    // Bumped on every navigation, store box update and dispose. A slow HLTB
    // lookup checks it, so it never updates the store box for a page you left.
    private latestStoreBoxUpdateId = 0;
    private storeBoxUpdatePending = false;
    private readonly unsubscribers: Array<() => void> = [];

    start() {
        // Keep the open store page in sync with settings, like the library
        // bar does. Only while this session exists.
        const scheduleUpdate = () => this.scheduleStoreBoxUpdate();
        this.unsubscribers.push(
            subscribeCache(statPreferencesKey, scheduleUpdate),
            subscribeCache(storePlacementKey, scheduleUpdate),
            subscribeCache(storePositionKey, scheduleUpdate),
            subscribeCache(hideDetailsKey, scheduleUpdate)
        );
        this.schedule(() => this.connect(), INITIAL_CONNECT_DELAY_MS);
    }

    dispose() {
        if (this.disposed) {
            return;
        }
        this.disposed = true;
        this.latestStoreBoxUpdateId++;

        for (const unsubscribe of this.unsubscribers) {
            unsubscribe();
        }
        this.unsubscribers.length = 0;

        for (const timer of this.timers) {
            clearTimeout(timer);
        }
        this.timers.clear();

        const socket = this.socket;
        this.socket = null;
        if (socket) {
            socket.onopen = null;
            socket.onmessage = null;
            socket.onclose = null;
            if (socket.readyState === WebSocket.OPEN) {
                this.evaluateOn(socket, REMOVE_STORE_BOX);
            }
            socket.close();
        }
    }

    private scheduleStoreBoxUpdate() {
        if (this.disposed || this.storeBoxUpdatePending || !this.socket) {
            return;
        }
        this.storeBoxUpdatePending = true;
        this.schedule(() => {
            this.storeBoxUpdatePending = false;
            void this.updateStoreBox();
        }, STORE_BOX_UPDATE_DELAY_MS);
    }

    private schedule(callback: () => void, delayMs: number) {
        const timer = setTimeout(() => {
            this.timers.delete(timer);
            if (!this.disposed) {
                callback();
            }
        }, delayMs);
        this.timers.add(timer);
    }

    private retry(reason: string) {
        if (this.disposed) {
            return;
        }
        if (this.retryDelayMs === INITIAL_CONNECT_DELAY_MS) {
            console.debug(`HLTB - waiting for the store tab: ${reason}`);
        }
        this.schedule(() => this.connect(), this.retryDelayMs);
        this.retryDelayMs = Math.min(this.retryDelayMs * 2, MAX_RETRY_DELAY_MS);
    }

    private async connect() {
        let tabs: unknown;
        try {
            const response = await fetchNoCors(DEBUGGER_TABS_URL);
            tabs = await response.json();
        } catch (error) {
            this.retry(`debugger not reachable (${error})`);
            return;
        }
        if (this.disposed) {
            return;
        }

        const storeTab = Array.isArray(tabs)
            ? tabs.find(isStoreDebuggerTab)
            : undefined;
        if (!storeTab) {
            this.retry('no store tab');
            return;
        }

        let socket: WebSocket;
        try {
            socket = new WebSocket(storeTab.webSocketDebuggerUrl);
        } catch (error) {
            this.retry(`could not open store tab connection (${error})`);
            return;
        }
        this.socket = socket;
        socket.onopen = () => {
            this.retryDelayMs = INITIAL_CONNECT_DELAY_MS;
            this.send('Page.enable');
            this.send('Page.getFrameTree');
        };
        socket.onmessage = (event) => this.handleMessage(event.data);
        // Also fires when the connection fails, after onerror.
        socket.onclose = () => {
            if (this.socket === socket) {
                this.socket = null;
                this.mainFrameId = null;
                this.appId = null;
                this.latestStoreBoxUpdateId++;
                this.retry('store tab connection closed');
            }
        };
    }

    private handleMessage(data: unknown) {
        if (this.disposed || typeof data !== 'string') {
            return;
        }

        let message: any;
        try {
            message = JSON.parse(data);
        } catch {
            return;
        }

        // The frame tree identifies the current document when we first attach.
        // Later full navigations refresh the box on Page.loadEventFired.
        const initialFrame = message?.result?.frameTree?.frame;
        if (initialFrame || message?.method === 'Page.frameNavigated') {
            const frame = initialFrame ?? message.params?.frame;
            if (!frame?.parentId && typeof frame?.url === 'string') {
                this.mainFrameId = frame.id;
                this.appId = parseStoreAppId(frame.url);
                this.latestStoreBoxUpdateId++;
                if (initialFrame) {
                    void this.updateStoreBox();
                }
            }
            return;
        }

        switch (message?.method) {
            case 'Page.navigatedWithinDocument': {
                const navigation = message.params;
                if (
                    navigation?.frameId !== this.mainFrameId ||
                    typeof navigation?.url !== 'string'
                ) {
                    break;
                }
                const appId = parseStoreAppId(navigation.url);
                if (appId !== this.appId) {
                    this.appId = appId;
                    if (appId !== null) {
                        this.evaluate(REMOVE_STORE_BOX);
                    }
                    void this.updateStoreBox();
                }
                break;
            }
            case 'Page.loadEventFired':
                void this.updateStoreBox();
                break;
            // Chrome debugger event: the store page called our Details button
            // function, so open the game on HLTB.
            case 'Runtime.bindingCalled':
                if (
                    this.appId !== null &&
                    message.params?.name === DETAILS_BUTTON_BINDING
                ) {
                    openHltbGamePage(message.params.payload);
                }
                break;
        }

        if (message?.result?.exceptionDetails) {
            console.debug(
                'HLTB - store page script failed:',
                message.result.exceptionDetails
            );
        }
    }

    private async updateStoreBox() {
        const storeBoxUpdateId = ++this.latestStoreBoxUpdateId;
        const appId = this.appId;
        let payload: StoreBoxPayload | null = null;
        if (appId !== null) {
            try {
                payload = await buildStoreBoxPayload(appId);
            } catch (error) {
                console.error('HLTB - failed to get store page stats:', error);
            }
        }
        const isStale =
            this.disposed || storeBoxUpdateId !== this.latestStoreBoxUpdateId;
        if (isStale) {
            return;
        }

        if (payload?.viewDetails) {
            // A binding is only installed into the pages that exist when it's
            // added, and adding it again is ignored while it's registered.
            // Removing and re-adding puts it into the page that just loaded.
            this.send('Runtime.removeBinding', {
                name: DETAILS_BUTTON_BINDING,
            });
            this.send('Runtime.addBinding', { name: DETAILS_BUTTON_BINDING });
        }

        this.evaluate(
            payload
                ? `(${showStoreBox})(${JSON.stringify(
                      payload
                  )}, ${parseStoreAppId})`
                : REMOVE_STORE_BOX
        );
    }

    private evaluate(expression: string) {
        if (this.socket) {
            this.evaluateOn(this.socket, expression);
        }
    }

    private evaluateOn(socket: WebSocket, expression: string) {
        this.sendOn(socket, 'Runtime.evaluate', { expression });
    }

    private send(method: string, params?: Record<string, unknown>) {
        if (this.socket) {
            this.sendOn(this.socket, method, params);
        }
    }

    private sendOn(
        socket: WebSocket,
        method: string,
        params?: Record<string, unknown>
    ) {
        if (socket.readyState === WebSocket.OPEN) {
            socket.send(
                JSON.stringify({ id: ++this.messageId, method, params })
            );
        }
    }
}

// Starts watching for the store. Returns the teardown for onDismount.
export function patchStore(): () => void {
    const history = findRouterHistory();
    if (!history) {
        console.warn(
            'HLTB - router history not found, store page stats are off'
        );
        return () => {};
    }

    let session: StoreSession | null = null;
    let onStore = false;
    let enabled = false;
    let stopped = false;

    const update = () => {
        const shouldRun = !stopped && onStore && enabled;
        if (shouldRun && !session) {
            session = new StoreSession();
            session.start();
        } else if (!shouldRun && session) {
            session.dispose();
            session = null;
        }
    };

    const handleLocation = (location?: RouterLocation) => {
        onStore = location?.pathname === STORE_ROUTE;
        update();
    };

    const readSetting = async () => {
        const showOnStore = await getShowOnStore();
        if (!stopped) {
            enabled = showOnStore;
            update();
        }
    };

    const unlisten = history.listen(handleLocation);
    const unsubscribe = subscribeCache(
        showOnStoreKey,
        () => void readSetting()
    );
    handleLocation(history.location);
    void readSetting();

    return () => {
        stopped = true;
        unlisten();
        unsubscribe();
        update();
    };
}
