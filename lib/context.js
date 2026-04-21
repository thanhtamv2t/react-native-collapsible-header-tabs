import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useRef } from 'react';
import { runOnUI, scrollTo, useSharedValue } from 'react-native-reanimated';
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
export function CollapsibleProvider({ children, headerHeight, minHeaderHeight, tabBarHeight, snapThreshold, velocityThreshold, snapDuration, }) {
    const scrollY = useSharedValue(0);
    const scrollX = useSharedValue(0);
    const activeTabIndex = useSharedValue(0);
    const isSnapping = useSharedValue(false);
    const scrollableRefs = useRef(new Map());
    /**
     * When the user switches tabs, the new tab's content list may be at a
     * different scroll position. We need to programmatically scroll it so the
     * header/tabbar position matches the current `scrollY`.
     *
     * NOTE: This runs on the JS thread. We capture the current scrollY.value
     * (readable from JS) then dispatch scrollTo on the UI thread via runOnUI.
     */
    function syncScrollOnTabChange(newIndex) {
        // Read shared value on JS side is safe (it returns a snapshot)
        const collapseRange = headerHeight - minHeaderHeight;
        const currentCollapse = Math.min(scrollY.value, collapseRange);
        const ref = scrollableRefs.current.get(newIndex);
        if (ref) {
            // scrollTo must run on UI thread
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
            isSnapping,
            headerHeight,
            minHeaderHeight,
            tabBarHeight,
            snapThreshold,
            velocityThreshold,
            snapDuration,
            scrollableRefs,
            syncScrollOnTabChange,
        }, children: children }));
}
//# sourceMappingURL=context.js.map