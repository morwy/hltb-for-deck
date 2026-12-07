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
    defaultStorePlacement,
    defaultStorePosition,
    getStorePlacement,
    getStorePosition,
    hideDetailsKey,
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
    HLTBStyle,
    isCleanStyle,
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
    const [style, setStyle] = useState<HLTBStyle>(persistedStyle);
    useEffect(() => setStyle(persistedStyle), [persistedStyle]);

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

    const styleOptions = [
        { data: 0, label: lang('default'), value: 'default' },
        { data: 1, label: lang('clean'), value: 'clean' },
        { data: 2, label: lang('cleanLeft'), value: 'clean-left' },
        { data: 3, label: lang('cleanDefault'), value: 'clean-default' },
    ] as const;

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
                        label={lang('hltbStyle')}
                        description={lang('cleanDesc')}
                        layout="below"
                        menuLabel={lang('hltbStyle')}
                        rgOptions={styleOptions.map((o) => ({
                            data: o.data,
                            label: o.label,
                        }))}
                        selectedOption={
                            styleOptions.find((o) => o.value === style)?.data ||
                            0
                        }
                        onChange={(newVal: { data: number; label: string }) => {
                            const newStyle =
                                styleOptions.find((o) => o.data === newVal.data)
                                    ?.value || 'default';
                            setStyle(newStyle);
                            updateCache(styleKey, newStyle);
                        }}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleMainStat')}
                        description={lang('toggleMainStatDesc')}
                        checked={preferences.showMain}
                        onChange={() => toggleShowMain()}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleMainPlusStat')}
                        description={lang('toggleMainPlusStatDesc')}
                        checked={preferences.showMainPlus}
                        onChange={() => toggleShowMainPlus()}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleCompletionistStat')}
                        description={lang('toggleCompletionistStatDesc')}
                        checked={preferences.showComplete}
                        onChange={() => toggleShowComplete()}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleAllPlayStylesStat')}
                        description={lang('toggleAllPlayStylesStatDesc')}
                        checked={preferences.showAllStyles}
                        onChange={() => toggleShowAllStyles()}
                    />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label={lang('toggleDetailsButton')}
                        description={lang('toggleDetailsButtonDesc')}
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
                        description={lang('customizeAppearanceDesc')}
                        checked={appearance.custom}
                        onChange={(v) => update({ custom: v })}
                    />
                </PanelSectionRow>
                {appearance.custom && (
                    <>
                        {isCleanStyle(style) && (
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
                        {(style === 'clean' || style === 'clean-left') && (
                            <PanelSectionRow>
                                <SliderField
                                    label={lang('barOpacity')}
                                    description={lang('barOpacityDesc')}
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
                                description={lang('textShadowDesc')}
                                checked={appearance.textShadow}
                                onChange={(v) => update({ textShadow: v })}
                            />
                        </PanelSectionRow>
                        <PanelSectionRow>
                            <SliderField
                                label={lang('textSize')}
                                description={lang('textSizeDesc')}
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
                                    description={lang('bottomBorderDesc')}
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
                        description={lang('showOnStoreDesc')}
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
