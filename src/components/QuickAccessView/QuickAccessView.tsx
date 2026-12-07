import {
    PanelSection,
    PanelSectionRow,
    ButtonItem,
    Navigation,
    DropdownItem,
    SliderField,
    ToggleField,
} from '@decky/ui';
import { useEffect, useState } from 'react';
import {
    backgroundStyleKey,
    clearCache,
    cleanPositions,
    defaultLibraryStyle,
    defaultStorePlacement,
    defaultStorePosition,
    getStorePlacement,
    getStorePosition,
    hideDetailsKey,
    type LibraryStylePreferences,
    showOnStoreKey,
    statPreferencesKey,
    StorePlacement,
    storePlacementKey,
    storePlacements,
    StorePosition,
    storePositionKey,
    storePositions,
    styleKey,
    updateCache,
} from '../../hooks/Cache';
import {
    HLTBBackgroundStyle,
    useBackgroundStyle,
    usePreference,
    useShowOnStore,
    useStyle,
} from '../../hooks/useStyle';
import { useStatPreferences } from '../../hooks/useStatPreferences';
import useLocalization from '../../hooks/useLocalization';
import { DEFAULT_APPEARANCE, hydrateAppearance } from '../../appearance';
import { useAppearance } from '../../hooks/useAppearance';

export const QuickAccessView = () => {
    const { appearance, update } = useAppearance();
    useEffect(() => void hydrateAppearance(), []);

    const handleClearCache = async () => {
        await clearCache();
        Navigation.CloseSideMenus();
    };
    // Show selections immediately while settings are saved.
    const persistedStyle = useStyle();
    const [libraryStyle, setLibraryStyle] = useState(persistedStyle);
    useEffect(() => setLibraryStyle(persistedStyle), [persistedStyle]);
    const { style, position } = libraryStyle ?? defaultLibraryStyle;
    const saveLibraryStyle = (next: LibraryStylePreferences) => {
        setLibraryStyle(next);
        void updateCache(styleKey, next);
    };

    const persistedBackgroundStyle = useBackgroundStyle();
    const [backgroundStyle, setBackgroundStyle] = useState<HLTBBackgroundStyle>(
        persistedBackgroundStyle
    );
    useEffect(
        () => setBackgroundStyle(persistedBackgroundStyle),
        [persistedBackgroundStyle]
    );

    const persistedHideDetails = usePreference();
    const [hideDetails, setHideDetails] = useState(persistedHideDetails);
    useEffect(
        () => setHideDetails(persistedHideDetails),
        [persistedHideDetails]
    );

    const persistedShowOnStore = useShowOnStore();
    const [showOnStore, setShowOnStore] = useState(persistedShowOnStore);
    useEffect(
        () => setShowOnStore(persistedShowOnStore),
        [persistedShowOnStore]
    );

    const preferences = useStatPreferences();

    const [storePlacement, setStorePlacement] = useState<StorePlacement | null>(
        null
    );
    const [storePosition, setStorePosition] = useState<StorePosition | null>(
        null
    );
    useEffect(() => {
        let mounted = true;
        Promise.all([getStorePlacement(), getStorePosition()]).then(
            ([placement, position]) => {
                if (!mounted) return;
                setStorePlacement((current) => current ?? placement);
                setStorePosition((current) => current ?? position);
            }
        );
        return () => {
            mounted = false;
        };
    }, []);

    const lang = useLocalization();

    const handleResetAppearance = () => {
        setBackgroundStyle('default');
        updateCache(backgroundStyleKey, 'default');
        update({ ...DEFAULT_APPEARANCE, custom: true });
    };

    const backgroundStyleOptions = [
        { data: 0, label: lang('default'), value: 'default' },
        { data: 1, label: lang('blur'), value: 'blur' },
    ] as const;

    const toggleShowMain = () => {
        preferences.showMain = !preferences.showMain;
        updateCache(statPreferencesKey, preferences);
    };

    const toggleShowMainPlus = () => {
        preferences.showMainPlus = !preferences.showMainPlus;
        updateCache(statPreferencesKey, preferences);
    };

    const toggleShowComplete = () => {
        preferences.showComplete = !preferences.showComplete;
        updateCache(statPreferencesKey, preferences);
    };

    const toggleShowAllStyles = () => {
        preferences.showAllStyles = !preferences.showAllStyles;
        updateCache(statPreferencesKey, preferences);
    };
    return (
        <>
            <PanelSection title={lang('library')}>
                <PanelSectionRow>
                    <DropdownItem
                        label={lang('style')}
                        explainer={lang('cleanDesc')}
                        layout="below"
                        menuLabel={lang('style')}
                        rgOptions={[
                            { data: 'default', label: lang('default') },
                            { data: 'clean', label: lang('cleanGameview') },
                        ]}
                        selectedOption={style}
                        disabled={libraryStyle === null}
                        onChange={({
                            data,
                        }: {
                            data: LibraryStylePreferences['style'];
                        }) => saveLibraryStyle({ style: data, position })}
                    />
                </PanelSectionRow>
                {style === 'clean' && (
                    <PanelSectionRow>
                        <DropdownItem
                            label={lang('position')}
                            explainer={lang('cleanPositionDesc')}
                            menuLabel={lang('position')}
                            layout="below"
                            rgOptions={cleanPositions.map((data) => ({
                                data,
                                label: lang(data),
                            }))}
                            selectedOption={position}
                            onChange={({
                                data,
                            }: {
                                data: LibraryStylePreferences['position'];
                            }) => saveLibraryStyle({ style, position: data })}
                        />
                    </PanelSectionRow>
                )}
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleMainStat')}
                        explainer={lang('toggleMainStatDesc')}
                        checked={preferences.showMain}
                        onChange={() => toggleShowMain()}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleMainPlusStat')}
                        explainer={lang('toggleMainPlusStatDesc')}
                        checked={preferences.showMainPlus}
                        onChange={() => toggleShowMainPlus()}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleCompletionistStat')}
                        explainer={lang('toggleCompletionistStatDesc')}
                        checked={preferences.showComplete}
                        onChange={() => toggleShowComplete()}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleAllPlayStylesStat')}
                        explainer={lang('toggleAllPlayStylesStatDesc')}
                        checked={preferences.showAllStyles}
                        onChange={() => toggleShowAllStyles()}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleDetailsButton')}
                        explainer={lang('toggleDetailsButtonDesc')}
                        checked={!hideDetails}
                        onChange={(checked) => {
                            setHideDetails(!checked);
                            updateCache(hideDetailsKey, !checked);
                        }}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('customizeAppearance')}
                        explainer={lang('customizeAppearanceDesc')}
                        checked={appearance.custom}
                        onChange={(v) => update({ custom: v })}
                    />
                </PanelSectionRow>
                {appearance.custom && (
                    <>
                        {style === 'clean' && (
                            <PanelSectionRow>
                                <DropdownItem
                                    label={lang('backgroundStyle')}
                                    layout="below"
                                    menuLabel={lang('backgroundStyle')}
                                    rgOptions={backgroundStyleOptions.map(
                                        (o) => ({
                                            data: o.data,
                                            label: o.label,
                                        })
                                    )}
                                    selectedOption={
                                        backgroundStyleOptions.find(
                                            (o) => o.value === backgroundStyle
                                        )?.data || 0
                                    }
                                    onChange={(newVal: {
                                        data: number;
                                        label: string;
                                    }) => {
                                        const newBackgroundStyle =
                                            backgroundStyleOptions.find(
                                                (o) => o.data === newVal.data
                                            )?.value || 'default';
                                        setBackgroundStyle(newBackgroundStyle);
                                        updateCache(
                                            backgroundStyleKey,
                                            newBackgroundStyle
                                        );
                                    }}
                                />
                            </PanelSectionRow>
                        )}
                        {style === 'clean' && position !== 'bottom' && (
                            <PanelSectionRow>
                                <SliderField
                                    label={lang('barOpacity')}
                                    explainer={lang('barOpacityDesc')}
                                    value={appearance.barAlpha}
                                    min={0}
                                    max={100}
                                    step={1}
                                    showValue
                                    valueSuffix="%"
                                    resetValue={DEFAULT_APPEARANCE.barAlpha}
                                    onChange={(v) => update({ barAlpha: v })}
                                />
                            </PanelSectionRow>
                        )}
                        <PanelSectionRow>
                            <ToggleField
                                label={lang('textShadow')}
                                explainer={lang('textShadowDesc')}
                                checked={appearance.textShadow}
                                onChange={(v) => update({ textShadow: v })}
                            />
                        </PanelSectionRow>
                        <PanelSectionRow>
                            <SliderField
                                label={lang('textSize')}
                                explainer={lang('textSizeDesc')}
                                value={appearance.textScale}
                                min={75}
                                max={150}
                                step={5}
                                showValue
                                valueSuffix="%"
                                resetValue={DEFAULT_APPEARANCE.textScale}
                                onChange={(v) => update({ textScale: v })}
                            />
                        </PanelSectionRow>
                        {style === 'default' && (
                            <PanelSectionRow>
                                <ToggleField
                                    label={lang('bottomBorder')}
                                    explainer={lang('bottomBorderDesc')}
                                    checked={appearance.border}
                                    onChange={(v) => update({ border: v })}
                                />
                            </PanelSectionRow>
                        )}
                        <PanelSectionRow>
                            <ButtonItem
                                layout="below"
                                onClick={handleResetAppearance}
                            >
                                {lang('resetAppearance')}
                            </ButtonItem>
                        </PanelSectionRow>
                    </>
                )}
            </PanelSection>
            <PanelSection title={lang('store')}>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('showOnStore')}
                        explainer={lang('showOnStoreDesc')}
                        checked={showOnStore}
                        onChange={(checked) => {
                            setShowOnStore(checked);
                            updateCache(showOnStoreKey, checked);
                        }}
                    />
                </PanelSectionRow>
                {showOnStore && (
                    <PanelSectionRow>
                        <DropdownItem
                            label={lang('storePlacement')}
                            menuLabel={lang('storePlacement')}
                            layout="below"
                            rgOptions={storePlacements.map((data) => ({
                                data,
                                label: lang(data),
                            }))}
                            selectedOption={
                                storePlacement ?? defaultStorePlacement
                            }
                            onChange={({ data }: { data: StorePlacement }) => {
                                setStorePlacement(data);
                                updateCache(storePlacementKey, data);
                            }}
                        />
                    </PanelSectionRow>
                )}
                {showOnStore && storePlacement === 'floating' && (
                    <PanelSectionRow>
                        <DropdownItem
                            label={lang('storePosition')}
                            menuLabel={lang('storePosition')}
                            layout="below"
                            rgOptions={storePositions.map((data) => ({
                                data,
                                label: lang(data),
                            }))}
                            selectedOption={
                                storePosition ?? defaultStorePosition
                            }
                            onChange={({ data }: { data: StorePosition }) => {
                                setStorePosition(data);
                                updateCache(storePositionKey, data);
                            }}
                        />
                    </PanelSectionRow>
                )}
            </PanelSection>
            <PanelSection title={lang('misc')}>
                <PanelSectionRow>
                    <ButtonItem layout="below" onClick={handleClearCache}>
                        {lang('clearCache')}
                    </ButtonItem>
                </PanelSectionRow>
            </PanelSection>
        </>
    );
};
