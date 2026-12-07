import { useEffect, useState } from 'react';
import {
    backgroundStyleKey,
    defaultLibraryStyle,
    getBackgroundStyle,
    getPreference,
    getShowOnStore,
    getStyle,
    hideDetailsKey,
    showOnStoreKey,
    styleKey,
    subscribeCache,
} from './Cache';
import type { LibraryStylePreferences } from './Cache';

export type HLTBBackgroundStyle = 'default' | 'blur';

export const useStyle = () => {
    const [style, setStyle] = useState<LibraryStylePreferences | null>(null);
    useEffect(() => {
        let mounted = true;
        let readSequence = 0;
        const read = async () => {
            const sequence = ++readSequence;
            const next = await getStyle().catch(() => defaultLibraryStyle);
            if (mounted && sequence === readSequence) setStyle(next);
        };
        read();
        const unsubscribe = subscribeCache(styleKey, read);
        return () => {
            mounted = false;
            unsubscribe();
        };
    }, []);

    return style;
};

export const useBackgroundStyle = (): HLTBBackgroundStyle => {
    const [backgroundStyle, setBackgroundStyle] =
        useState<HLTBBackgroundStyle>('default');
    useEffect(() => {
        let mounted = true;
        let readSequence = 0;
        const read = async () => {
            const sequence = ++readSequence;
            try {
                const next = await getBackgroundStyle();
                if (mounted && sequence === readSequence)
                    setBackgroundStyle(next);
            } catch {
                if (mounted && sequence === readSequence)
                    setBackgroundStyle('default');
            }
        };
        read();
        const unsubscribe = subscribeCache(backgroundStyleKey, read);
        return () => {
            mounted = false;
            unsubscribe();
        };
    }, []);

    return backgroundStyle;
};

export const usePreference = () => {
    const [pref, setPref] = useState<boolean>(false);
    useEffect(() => {
        let mounted = true;
        const read = async () => {
            const next = await getPreference();
            if (mounted) setPref(next);
        };
        read();
        const unsubscribe = subscribeCache(hideDetailsKey, read);
        return () => {
            mounted = false;
            unsubscribe();
        };
    }, []);

    return pref;
};

export const useShowOnStore = () => {
    const [showOnStore, setShowOnStore] = useState<boolean>(true);
    useEffect(() => {
        let mounted = true;
        const read = async () => {
            const next = await getShowOnStore();
            if (mounted) setShowOnStore(next);
        };
        read();
        const unsubscribe = subscribeCache(showOnStoreKey, read);
        return () => {
            mounted = false;
            unsubscribe();
        };
    }, []);

    return showOnStore;
};
