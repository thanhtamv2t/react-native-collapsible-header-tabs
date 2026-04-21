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
import { useSharedValue, useAnimatedScrollHandler } from 'react-native-reanimated';
import type { CollapsibleHeaderConfig } from './types';
import type Animated from 'react-native-reanimated';
type AnimatedScrollRef = ReturnType<typeof import('react-native-reanimated').useAnimatedRef<Animated.ScrollView>>;
export interface CollapsibleHeaderState {
    headerY: ReturnType<typeof useSharedValue<number>>;
    isSnapping: ReturnType<typeof useSharedValue<boolean>>;
    activeTabSV: ReturnType<typeof useSharedValue<number>>;
    collapseRange: number;
    topPadding: number;
    scrollHandlers: ReturnType<typeof useAnimatedScrollHandler>[];
    handleTabPress: (idx: number) => void;
    handlePageScroll: (e: {
        nativeEvent: {
            position: number;
            offset: number;
        };
    }) => void;
    handlePageSelected: (e: {
        nativeEvent: {
            position: number;
        };
    }) => void;
    collapse: () => void;
    expand: () => void;
}
export declare function useCollapsibleHeader(scrollRefs: AnimatedScrollRef[], pagerSetPage: (idx: number) => void, headerHeight: number, tabBarHeight: number, safeAreaTop: number, tabCount: number, onTabChange?: (idx: number) => void, config?: CollapsibleHeaderConfig): CollapsibleHeaderState;
export {};
//# sourceMappingURL=useCollapsibleHeader.d.ts.map