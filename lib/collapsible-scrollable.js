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
        // Velocity-aware snap decision.
        //
        // BUG FIX: Previously we returned early when y was already at/past an edge
        // (y <= 0 || y >= collapseRange). This caused "rollback":
        //   1. User flicks fast → content overshoots collapseRange (e.g. y = 350)
        //   2. Old code: y >= collapseRange → early return, no snap
        //   3. isSnapping stays false → momentum bounce fires onScroll
        //   4. onScroll updates scrollY with the bouncing-back position → header uncollapses
        //
        // Fix: always call startSnap when y is past an edge. This sets isSnapping = true
        // which blocks onScroll from updating scrollY while momentum bounces back.
        // useAnimatedReaction immediately drives scrollTo(ref, collapseRange, false)
        // which stops the bounce. Zero rollback.
        onEndDrag: (event) => {
            'worklet';
            var _a, _b;
            if (!snapCfg)
                return; // snap disabled
            if (activeTabIndex.value !== tabIndex)
                return;
            const y = event.contentOffset.y;
            const vy = (_b = (_a = event.velocity) === null || _a === void 0 ? void 0 : _a.y) !== null && _b !== void 0 ? _b : 0;
            const { snapThreshold, velocityThreshold } = snapCfg;
            let target;
            // 1. Velocity overrides everything
            if (vy > velocityThreshold) {
                target = collapseRange; // fast downward → collapse
            }
            else if (vy < -velocityThreshold) {
                target = 0; // fast upward → expand
                // 2. Overshot an edge — lock it in (prevents momentum rollback)
            }
            else if (y >= collapseRange) {
                target = collapseRange;
            }
            else if (y <= 0) {
                target = 0;
                // 3. Mid-range — asymmetric threshold from nearest edge
            }
            else {
                const nearCollapsed = scrollY.value > collapseRange * 0.5;
                target = nearCollapsed
                    ? (y < collapseRange * (1 - snapThreshold) ? 0 : collapseRange)
                    : (y >= collapseRange * snapThreshold ? collapseRange : 0);
            }
            startSnap(target);
        },
        // ── onMomentumEnd ───────────────────────────────────────────────────────
        // Safety net: fires if momentum ends in a mid-state that onEndDrag missed
        // (rare, but can happen when snap finishes before momentum does).
        onMomentumEnd: (event) => {
            'worklet';
            if (!snapCfg)
                return;
            if (isSnapping.value)
                return; // snap already in progress
            if (activeTabIndex.value !== tabIndex)
                return;
            const y = event.contentOffset.y;
            // Past edges → lock in
            if (y <= 0) {
                startSnap(0);
                return;
            }
            if (y >= collapseRange) {
                startSnap(collapseRange);
                return;
            }
            // Mid-range → determine snap direction
            if (y > 1 && y < collapseRange - 1) {
                const { snapThreshold } = snapCfg;
                const nearCollapsed = scrollY.value > collapseRange * 0.5;
                const target = nearCollapsed
                    ? (y < collapseRange * (1 - snapThreshold) ? 0 : collapseRange)
                    : (y >= collapseRange * snapThreshold ? collapseRange : 0);
                startSnap(target);
            }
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