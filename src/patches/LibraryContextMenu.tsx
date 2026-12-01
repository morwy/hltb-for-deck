// Credit to https://github.com/SteamGridDB/decky-steamgriddb/ for most of this
import {
    afterPatch,
    fakeRenderComponent,
    findInReactTree,
    findModule,
    Patch,
    findInTree,
    removeHookStubs,
} from '@decky/ui';

import { HLTBContextMenuItem } from '../components/HLTBContextMenuItem';

const getOverviewAppId = (component: any): number | null =>
    component?._owner?.pendingProps?.overview?.appid ?? null;

const getTreeAppId = (tree: any): number | null => {
    const appData = findInTree(tree, (x) => x?.app?.appid, {
        walkable: ['props', 'children'],
    });

    return appData?.app?.appid ?? null;
};

const resolveComponentAppId = (component: any): number | null =>
    getOverviewAppId(component) ?? getTreeAppId(component?.props?.children);

const resolveUpdatedAppId = (
    children: any[],
    currentAppId: number | null
): number | null => {
    if (!Array.isArray(children)) {
        return null;
    }

    const parentOverview = children.find((item) => {
        const componentAppId = getOverviewAppId(item) ?? getTreeAppId(item);
        return componentAppId !== null && componentAppId !== currentAppId;
    });

    if (parentOverview) {
        return getOverviewAppId(parentOverview) ?? getTreeAppId(parentOverview);
    }

    return getTreeAppId(children) ?? currentAppId;
};

const addStatsSettingsMenuItem = (children: any[], appId: number) => {
    if (!Array.isArray(children)) {
        return;
    }

    // Find the index of the menu item for the game's properties
    const propertiesMenuItem = children.findIndex((item) =>
        findInReactTree(
            item,
            (x) =>
                x?.onSelected &&
                x.onSelected.toString().includes('AppProperties')
        )
    );

    if (propertiesMenuItem === -1) {
        return;
    }

    // Add the HLTB Stats Setting Menu Item before the Properties Menu Item
    children.splice(
        propertiesMenuItem,
        0,
        <HLTBContextMenuItem appId={`${appId}`} />
    );
};

const removeStatsSettingsMenuItem = (children: any[]) => {
    if (!Array.isArray(children)) {
        return;
    }

    const hltbIndex = children.findIndex(
        (x: any) => x?.key === 'hltb-for-deck-stats-settings'
    );
    if (hltbIndex !== -1) {
        children.splice(hltbIndex, 1);
    }
};

const getFunctionSource = (value: unknown): string => {
    if (typeof value !== 'function') {
        return '';
    }

    try {
        const source = value.toString();
        if (typeof source === 'string') {
            return source;
        }
    } catch {
        // Fall back to the native source for patched or unusual exports.
    }

    try {
        return Function.prototype.toString.call(value);
    } catch {
        return '';
    }
};

const getContextMenuComponent = (module: unknown): unknown => {
    if (!module || typeof module !== 'object') {
        return;
    }

    let exports: unknown[];
    try {
        exports = Object.values(module);
    } catch {
        // Some Steam modules expose getters that throw when read.
        return;
    }

    if (
        !exports.some((value) =>
            getFunctionSource(value).includes('().LibraryContextMenu')
        )
    ) {
        return;
    }
    return exports.find((value) =>
        getFunctionSource(value).includes('navigator:')
    );
};

const findLibraryContextMenu = () => {
    let component: unknown;
    try {
        findModule((module) => {
            component = getContextMenuComponent(module);
            return typeof component === 'function';
        });
    } catch (error) {
        console.warn('HLTB - failed to search for LibraryContextMenu:', error);
        return null;
    }

    if (typeof component !== 'function') {
        console.warn('HLTB - LibraryContextMenu component not found');
        return null;
    }

    try {
        const libraryContextMenu = fakeRenderComponent(component)?.type;
        if (typeof libraryContextMenu?.prototype?.render === 'function') {
            return libraryContextMenu;
        }
    } catch (error) {
        removeHookStubs();
        console.error('HLTB - failed to resolve LibraryContextMenu:', error);
        return null;
    }

    console.warn('HLTB - LibraryContextMenu render method not found');
    return null;
};

const contextMenuPatch = () => {
    // Variable for all patches applied to LibraryContextMenu
    const patches: {
        patchOne?: Patch;
        patchTwo?: Patch;
        unpatch: () => void;
    } = {
        unpatch: () => null,
    };
    let currentAppId: number | null = null;

    const LibraryContextMenu = findLibraryContextMenu();
    if (!LibraryContextMenu) {
        return patches;
    }

    patches.patchOne = afterPatch(
        LibraryContextMenu.prototype,
        'render',
        (_: Record<string, unknown>[], component: any) => {
            // Get the current app's ID
            const appid = resolveComponentAppId(component);
            currentAppId = appid;

            if (appid === null) {
                return component;
            }

            if (
                !patches.patchTwo &&
                typeof component?.type?.prototype?.shouldComponentUpdate ===
                    'function'
            ) {
                patches.patchTwo = afterPatch(
                    component.type.prototype,
                    'shouldComponentUpdate',
                    ([nextProps]: any, shouldUpdate: boolean) => {
                        removeStatsSettingsMenuItem(nextProps.children);

                        if (shouldUpdate === true) {
                            const updatedAppid = resolveUpdatedAppId(
                                nextProps.children,
                                currentAppId
                            );

                            currentAppId = updatedAppid;
                            if (updatedAppid !== null) {
                                addStatsSettingsMenuItem(
                                    nextProps.children,
                                    updatedAppid
                                );
                            }
                        }

                        return shouldUpdate;
                    }
                );
            } else {
                // Add the Menu Item if we've already patched
                addStatsSettingsMenuItem(component.props.children, appid);
            }

            return component;
        }
    );
    patches.unpatch = () => {
        patches.patchOne?.unpatch();
        patches.patchTwo?.unpatch();
    };
    return patches;
};

export default contextMenuPatch;
