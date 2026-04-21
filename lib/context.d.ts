import React from 'react';
import type { AnimatedRef } from 'react-native-reanimated';
import Animated, { useSharedValue } from 'react-native-reanimated';
export interface CollapsibleContextType {
    scrollY: ReturnType<typeof useSharedValue<number>>;
    scrollX: ReturnType<typeof useSharedValue<number>>;
    activeTabIndex: ReturnType<typeof useSharedValue<number>>;
    isSnapping: ReturnType<typeof useSharedValue<boolean>>;
    headerHeight: number;
    minHeaderHeight: number;
    tabBarHeight: number;
    /** Snap config forwarded from CollapsibleHeaderTabView props */
    snapThreshold: number;
    velocityThreshold: number;
    snapDuration: number;
    scrollableRefs: React.MutableRefObject<Map<number, AnimatedRef<Animated.ScrollView>>>;
    syncScrollOnTabChange: (newIndex: number) => void;
}
export declare function useCollapsibleContext(): CollapsibleContextType;
interface CollapsibleProviderProps {
    children: React.ReactNode;
    headerHeight: number;
    minHeaderHeight: number;
    tabBarHeight: number;
    snapThreshold: number;
    velocityThreshold: number;
    snapDuration: number;
}
export declare function CollapsibleProvider({ children, headerHeight, minHeaderHeight, tabBarHeight, snapThreshold, velocityThreshold, snapDuration, }: CollapsibleProviderProps): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=context.d.ts.map