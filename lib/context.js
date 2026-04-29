import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useRef } from 'react';
import { cancelAnimation, Easing, runOnUI, scrollTo, useAnimatedReaction, useSharedValue, withTiming, } from 'react-native-reanimated';
// ─── Snap defaults ────────────────────────────────────────────────────────────
const SNAP_DEFAULTS = {
    snapThreshold: 0.01,
    velocityThreshold: 100,
    snapDuration: 220,
};
// ─── Context ──────────────────────────────────────────────────────────────────
const CollapsibleContext = createContext(null);
// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useCollapsibleContext() {
    const ctx = useContext(CollapsibleContext);
    if (!ctx) {
        throw new Error('useCollapsibleContext must be used within CollapsibleHeaderTabView. ' +
            'Wrap your component tree with <CollapsibleHeaderTabView>.');
    }
    return ctx;
}
export function CollapsibleProvider({ children, headerHeight, minHeaderHeight, tabBarHeight, snapConfig, }) {
    var _a, _b, _c, _d;
    const scrollY = useSharedValue(0);
    const scrollX = useSharedValue(0);
    const activeTabIndex = useSharedValue(0);
    const isSnapping = useSharedValue(false);
    const scrollableRefs = useRef(new Map());
    // Resolve snap config — null when snap is disabled
    const snapCfg = snapConfig
        ? {
            snapThreshold: (_a = snapConfig.snapThreshold) !== null && _a !== void 0 ? _a : SNAP_DEFAULTS.snapThreshold,
            velocityThreshold: (_b = snapConfig.velocityThreshold) !== null && _b !== void 0 ? _b : SNAP_DEFAULTS.velocityThreshold,
            snapDuration: (_c = snapConfig.snapDuration) !== null && _c !== void 0 ? _c : SNAP_DEFAULTS.snapDuration,
        }
        : null;
    const collapseRange = headerHeight - minHeaderHeight;
    // ── Snap reaction ─────────────────────────────────────────────────────────
    // Fires on the UI thread in the SAME frame as withTiming's step.
    // Drives ALL registered lists via scrollTo(false) so header and content
    // update together — zero gap, zero glitch.
    useAnimatedReaction(() => ({ y: scrollY.value, snapping: isSnapping.value, idx: activeTabIndex.value }), ({ y, snapping, idx }) => {
        'worklet';
        if (!snapping)
            return;
        // Only drive the ACTIVE tab — scrolling all tabs simultaneously causes
        // native scroll contention and makes the UI feel janky/laggy.
        const ref = scrollableRefs.current.get(idx);
        if (ref)
            scrollTo(ref, 0, y, false);
    });
    // ── startSnap (UI thread) ─────────────────────────────────────────────────
    // NOTE: This function is called from worklets inside CollapsibleScrollable,
    // so it must itself be a worklet-compatible reference. We expose it via
    // context as a plain JS function that dispatches to runOnUI — consumers on
    // the UI thread (scroll handlers) call it directly with 'worklet' inline.
    // The actual withTiming call below IS a worklet; it's called only from
    // inside other worklets.
    const snapDuration = (_d = snapCfg === null || snapCfg === void 0 ? void 0 : snapCfg.snapDuration) !== null && _d !== void 0 ? _d : SNAP_DEFAULTS.snapDuration;
    function startSnap(target) {
        'worklet';
        isSnapping.value = true;
        scrollY.value = withTiming(target, { duration: snapDuration, easing: Easing.out(Easing.quad) }, () => {
            'worklet';
            isSnapping.value = false;
        });
    }
    function cancelSnap() {
        'worklet';
        cancelAnimation(scrollY);
        isSnapping.value = false;
    }
    // ── syncScrollOnTabChange (JS thread) ────────────────────────────────────
    function syncScrollOnTabChange(newIndex) {
        const currentCollapse = Math.min(scrollY.value, collapseRange);
        const ref = scrollableRefs.current.get(newIndex);
        if (ref) {
            runOnUI(() => {
                'worklet';
                scrollTo(ref, 0, currentCollapse, false);
            })();
        }
    }
    return (_jsx(CollapsibleContext.Provider, { value: {
            scrollY,
            scrollX,
            activeTabIndex,
            headerHeight,
            minHeaderHeight,
            tabBarHeight,
            scrollableRefs,
            syncScrollOnTabChange,
            isSnapping,
            snapCfg,
            startSnap,
            cancelSnap,
        }, children: children }));
}
//# sourceMappingURL=context.js.map