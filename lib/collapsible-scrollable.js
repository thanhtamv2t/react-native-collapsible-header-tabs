import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedRef, useAnimatedScrollHandler } from 'react-native-reanimated';
import { useCollapsibleContext } from './context';
// ─── Shared scroll-handler builder ────────────────────────────────────────────
//
// Architecture (mirrors old version):
//
//   DRAG mode  (isSnapping = false):
//     onScroll → scrollY   (scroll drives header — zero lag)
//
//   SNAP mode  (isSnapping = true):
//     startSnap → withTiming(scrollY) → useAnimatedReaction → scrollTo(allRefs)
//     Both header translateY and list contentOffset update in the SAME UI frame.
//     → Zero gap. Zero glitch.
//
// Snap is only active when the context exposes a non-null `snapCfg`.
// Export this hook so custom scroll components (MasonryList, FlatList wrappers,
// etc.) can plug in without wrapping in CollapsibleScrollable.
export function useCollapsibleScrollHandler(tabIndex) {
    const { scrollY, activeTabIndex, isSnapping, snapCfg, startSnap, cancelSnap, headerHeight, minHeaderHeight, } = useCollapsibleContext();
    const collapseRange = headerHeight - minHeaderHeight;
    return useAnimatedScrollHandler({
        // ── onBeginDrag ─────────────────────────────────────────────────────────
        // If a snap animation is running, let the user cancel it immediately.
        onBeginDrag: () => {
            'worklet';
            if (isSnapping.value) {
                cancelSnap();
            }
        },
        // ── onScroll ────────────────────────────────────────────────────────────
        // Only the active tab drives the shared scrollY while NOT snapping.
        onScroll: (event) => {
            'worklet';
            if (isSnapping.value)
                return; // snap is driving scrollY — ignore
            if (activeTabIndex.value !== tabIndex)
                return; // not the active tab
            scrollY.value = Math.max(0, Math.min(event.contentOffset.y, collapseRange));
        },
        // ── onEndDrag ───────────────────────────────────────────────────────────
        // Direction-based snap: even the lightest swipe must snap.
        //
        // Strategy:
        //   1. Edge overshoot → lock to that edge (prevents momentum rollback)
        //   2. Any detectable velocity (|vy| > 1) → snap in swipe direction
        //   3. True zero-velocity (user stopped finger dead) → nearest edge
        //
        // This guarantees that the gentlest flick always triggers a snap.
        onEndDrag: (event) => {
            'worklet';
            var _a, _b;
            if (!snapCfg)
                return;
            if (activeTabIndex.value !== tabIndex)
                return;
            const y = event.contentOffset.y;
            const vy = (_b = (_a = event.velocity) === null || _a === void 0 ? void 0 : _a.y) !== null && _b !== void 0 ? _b : 0;
            // Edge lock — prevents momentum rollback at boundaries
            if (y >= collapseRange) {
                startSnap(collapseRange);
                return;
            }
            if (y <= 0) {
                startSnap(0);
                return;
            }
            // Direction-based: ANY detectable velocity triggers directional snap.
            // vy > 0 means scrolling content up (collapsing), vy < 0 means down (expanding).
            if (vy > 1) {
                startSnap(collapseRange); // swipe up → collapse
            }
            else if (vy < -1) {
                startSnap(0); // swipe down → expand
            }
            else {
                // Finger stopped dead — snap to nearest edge
                startSnap(y >= collapseRange * 0.5 ? collapseRange : 0);
            }
        },
        // ── onMomentumEnd ───────────────────────────────────────────────────────
        // Safety net: fires only if onEndDrag didn't start a snap (rare).
        onMomentumEnd: (event) => {
            'worklet';
            if (!snapCfg)
                return;
            if (isSnapping.value)
                return; // snap already in progress — do nothing
            if (activeTabIndex.value !== tabIndex)
                return;
            const y = event.contentOffset.y;
            // Snap to nearest edge wherever momentum settled
            if (y <= 0) {
                startSnap(0);
                return;
            }
            if (y >= collapseRange) {
                startSnap(collapseRange);
                return;
            }
            startSnap(y >= collapseRange * 0.5 ? collapseRange : 0);
        },
    });
}
// ─── CollapsibleScrollable ─────────────────────────────────────────────────────
/**
 * Drop-in replacement for `ScrollView` inside a tab scene.
 *
 * Automatically:
 * - Tracks scroll to update the shared `scrollY` context value
 * - Applies `paddingTop` equal to `headerHeight + tabBarHeight`
 * - Registers its ref so the orchestrator can sync scroll on tab switch
 * - Participates in snap-to-edge logic when `snapConfig` is provided
 *
 * For custom scroll components (MasonryList, FlatList wrappers, etc.), use
 * `useCollapsibleScrollHandler` directly instead of wrapping in this component.
 *
 * Usage:
 * ```tsx
 * renderScene={({ index }) => (
 *   <CollapsibleScrollable tabIndex={index}>
 *     <MyContent />
 *   </CollapsibleScrollable>
 * )}
 * ```
 */
export function CollapsibleScrollable({ tabIndex, children, contentBottomPadding = 32, }) {
    const { headerHeight, tabBarHeight, scrollableRefs } = useCollapsibleContext();
    const scrollRef = useAnimatedRef();
    // Register this ref so the orchestrator can programmatically sync scroll
    React.useEffect(() => {
        scrollableRefs.current.set(tabIndex, scrollRef);
        return () => {
            scrollableRefs.current.delete(tabIndex);
        };
        // scrollRef identity is stable from useAnimatedRef
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tabIndex]);
    const scrollHandler = useCollapsibleScrollHandler(tabIndex);
    const topPadding = headerHeight + tabBarHeight;
    return (_jsx(Animated.ScrollView, { bounces: false, ref: scrollRef, onScroll: scrollHandler, scrollEventThrottle: 16, contentContainerStyle: [
            styles.contentContainer,
            { paddingTop: topPadding, paddingBottom: contentBottomPadding },
        ], children: children }));
}
const styles = StyleSheet.create({
    contentContainer: {
        flexGrow: 1,
    },
});
//# sourceMappingURL=collapsible-scrollable.js.map