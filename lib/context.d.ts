import React from 'react';
import type { AnimatedRef } from 'react-native-reanimated';
import Animated, { useSharedValue } from 'react-native-reanimated';
import type { SnapConfig } from './types';
export interface CollapsibleContextType {
    /** Y offset of the currently scrolling tab (drives header + tabbar translateY) */
    scrollY: ReturnType<typeof useSharedValue<number>>;
    /** PagerView position (position + offset) — drives tab indicator */
    scrollX: ReturnType<typeof useSharedValue<number>>;
    /** Index of the currently active/visible tab */
    activeTabIndex: ReturnType<typeof useSharedValue<number>>;
    /** Full expanded header height */
    headerHeight: number;
    /** Collapsed (minimum) header height  */
    minHeaderHeight: number;
    /** Height of the sticky tab bar */
    tabBarHeight: number;
    /** Map of tab index → scroll ref, for programmatic sync on tab switch */
    scrollableRefs: React.MutableRefObject<Map<number, AnimatedRef<Animated.ScrollView>>>;
    /**
     * Must be called when switching to a new tab. Ensures the new tab's scroll
     * position keeps the header/tabbar position consistent (no sudden jump).
     */
    syncScrollOnTabChange: (newIndex: number) => void;
    /** Whether the header is currently in the middle of a snap animation */
    isSnapping: ReturnType<typeof useSharedValue<boolean>>;
    /**
     * Resolved snap configuration. Null when snap is disabled.
     * Exposed so CollapsibleScrollable can read thresholds on the UI thread.
     */
    snapCfg: Required<SnapConfig> | null;
    /**
     * Trigger a snap animation to the target Y position (UI thread worklet).
     * The reaction inside the provider mirrors scrollY to ALL active lists.
     */
    startSnap: (target: number) => void;
    /**
     * Cancel any in-progress snap animation (UI thread worklet).
     * Called by onBeginDrag to let the user take back control.
     */
    cancelSnap: () => void;
}
export declare function useCollapsibleContext(): CollapsibleContextType;
interface CollapsibleProviderProps {
    children: React.ReactNode;
    headerHeight: number;
    minHeaderHeight: number;
    tabBarHeight: number;
    snapConfig?: SnapConfig;
}
export declare function CollapsibleProvider({ children, headerHeight, minHeaderHeight, tabBarHeight, snapConfig, }: CollapsibleProviderProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=context.d.ts.map