/**
 * useCollapsibleHeader
 *
 * Core hook encapsulating all shared values, snap logic, and scroll handlers.
 * The hosting component must create exactly the right number of AnimatedRefs
 * (one per tab) and pass them in — React hook rules forbid creating refs in
 * a loop, so up to MAX_TABS are pre-created in the component and the hook
 * receives a fixed-length array.
 *
 * Architecture
 * ────────────
 *   DRAG mode  (isSnapping = false):
 *     onScroll → headerY   (scroll drives header — zero lag)
 *
 *   SNAP mode  (isSnapping = true):
 *     withTiming → headerY → useAnimatedReaction → scrollTo(activeRef, false)
 *     Both header translateY and list contentOffset update in the SAME UI frame.
 *     → Zero gap. Zero glitch.
 */
import { useRef } from 'react';
import { useSharedValue, useAnimatedScrollHandler, useAnimatedReaction, withTiming, Easing, cancelAnimation, scrollTo, runOnUI, } from 'react-native-reanimated';
// ─── Constants ───────────────────────────────────────────────────────────────
const DEFAULTS = {
    snapThreshold: 0.01,
    velocityThreshold: 100,
    snapDuration: 220,
};
// ─── Hook ────────────────────────────────────────────────────────────────────
export function useCollapsibleHeader(scrollRefs, pagerSetPage, headerHeight, tabBarHeight, safeAreaTop, tabCount, onTabChange, config) {
    var _a, _b, _c;
    const snapThreshold = (_a = config === null || config === void 0 ? void 0 : config.snapThreshold) !== null && _a !== void 0 ? _a : DEFAULTS.snapThreshold;
    const velocityThreshold = (_b = config === null || config === void 0 ? void 0 : config.velocityThreshold) !== null && _b !== void 0 ? _b : DEFAULTS.velocityThreshold;
    const snapDuration = (_c = config === null || config === void 0 ? void 0 : config.snapDuration) !== null && _c !== void 0 ? _c : DEFAULTS.snapDuration;
    const collapseRange = headerHeight - safeAreaTop;
    const topPadding = headerHeight + tabBarHeight;
    // ── Shared values ────────────────────────────────────────────────────────
    const headerY = useSharedValue(0);
    const isSnapping = useSharedValue(false);
    const activeTabSV = useSharedValue(0);
    // ── Snap reaction ────────────────────────────────────────────────────────
    // Fires on the UI thread in the SAME frame as withTiming's step.
    // Drives the active list via scrollTo(false) → both views update together.
    useAnimatedReaction(() => ({ y: headerY.value, snapping: isSnapping.value }), ({ y, snapping }) => {
        'worklet';
        if (!snapping)
            return;
        const idx = activeTabSV.value;
        const ref = scrollRefs[idx];
        if (ref)
            scrollTo(ref, 0, y, false);
    });
    // ── Snap trigger ─────────────────────────────────────────────────────────
    const startSnap = (target) => {
        'worklet';
        isSnapping.value = true;
        headerY.value = withTiming(target, { duration: snapDuration, easing: Easing.out(Easing.quad) }, () => {
            'worklet';
            isSnapping.value = false;
        });
    };
    // ── Scroll handler factory ────────────────────────────────────────────────
    function makeHandler(tabIdx) {
        return {
            onBeginDrag: () => {
                'worklet';
                if (isSnapping.value) {
                    cancelAnimation(headerY);
                    isSnapping.value = false;
                }
            },
            onScroll: (e) => {
                'worklet';
                if (isSnapping.value)
                    return;
                if (activeTabSV.value !== tabIdx)
                    return;
                headerY.value = Math.max(0, Math.min(e.contentOffset.y, collapseRange));
            },
            onEndDrag: (e) => {
                'worklet';
                var _a, _b;
                if (activeTabSV.value !== tabIdx)
                    return;
                const y = e.contentOffset.y;
                if (y <= 0 || y >= collapseRange)
                    return;
                const vy = (_b = (_a = e.velocity) === null || _a === void 0 ? void 0 : _a.y) !== null && _b !== void 0 ? _b : 0;
                let target;
                if (vy > velocityThreshold) {
                    target = collapseRange;
                }
                else if (vy < -velocityThreshold) {
                    target = 0;
                }
                else {
                    // Asymmetric: measure threshold from the nearest edge.
                    const nearCollapsed = headerY.value > collapseRange * 0.5;
                    target = nearCollapsed
                        ? (y < collapseRange * (1 - snapThreshold) ? 0 : collapseRange)
                        : (y >= collapseRange * snapThreshold ? collapseRange : 0);
                }
                startSnap(target);
            },
            onMomentumEnd: (e) => {
                'worklet';
                if (isSnapping.value)
                    return;
                if (activeTabSV.value !== tabIdx)
                    return;
                const y = e.contentOffset.y;
                if (y > 1 && y < collapseRange - 1) {
                    const nearCollapsed = headerY.value > collapseRange * 0.5;
                    const target = nearCollapsed
                        ? (y < collapseRange * (1 - snapThreshold) ? 0 : collapseRange)
                        : (y >= collapseRange * snapThreshold ? collapseRange : 0);
                    startSnap(target);
                }
            },
        };
    }
    // ── Create scroll handlers ────────────────────────────────────────────────
    // We pre-create MAX_TABS handlers; extras are unused. React hook rules
    // require a fixed number of hook calls at the top level.
    const h0 = useAnimatedScrollHandler(makeHandler(0));
    const h1 = useAnimatedScrollHandler(makeHandler(1));
    const h2 = useAnimatedScrollHandler(makeHandler(2));
    const h3 = useAnimatedScrollHandler(makeHandler(3));
    const h4 = useAnimatedScrollHandler(makeHandler(4));
    const allHandlers = [h0, h1, h2, h3, h4];
    const scrollHandlers = allHandlers.slice(0, tabCount);
    // ── Tab press (tap) ───────────────────────────────────────────────────────
    const handleTabPress = (idx) => {
        const destRef = scrollRefs[idx];
        runOnUI(() => {
            'worklet';
            activeTabSV.value = idx;
            if (destRef)
                scrollTo(destRef, 0, headerY.value, false);
        })();
        pagerSetPage(idx);
    };
    // ── Page scroll (swipe pre-position) ─────────────────────────────────────
    const didPreposition = useRef(false);
    const handlePageScroll = (e) => {
        const { offset } = e.nativeEvent;
        if (offset < 0.01 || offset > 0.99) {
            didPreposition.current = false;
            return;
        }
        if (didPreposition.current)
            return;
        didPreposition.current = true;
        runOnUI(() => {
            'worklet';
            const y = headerY.value;
            const active = activeTabSV.value;
            for (let i = 0; i < scrollRefs.length; i++) {
                if (i !== active && scrollRefs[i])
                    scrollTo(scrollRefs[i], 0, y, false);
            }
        })();
    };
    // ── Page selected ─────────────────────────────────────────────────────────
    const handlePageSelected = (e) => {
        const idx = e.nativeEvent.position;
        didPreposition.current = false;
        onTabChange === null || onTabChange === void 0 ? void 0 : onTabChange(idx);
        runOnUI(() => {
            'worklet';
            activeTabSV.value = idx;
        })();
    };
    // ── Imperative controls ───────────────────────────────────────────────────
    const collapse = () => {
        runOnUI(() => {
            'worklet';
            startSnap(collapseRange);
        })();
    };
    const expand = () => {
        runOnUI(() => {
            'worklet';
            startSnap(0);
        })();
    };
    return {
        headerY,
        isSnapping,
        activeTabSV,
        collapseRange,
        topPadding,
        scrollHandlers,
        handleTabPress,
        handlePageScroll,
        handlePageSelected,
        collapse,
        expand,
    };
}
//# sourceMappingURL=useCollapsibleHeader.js.map