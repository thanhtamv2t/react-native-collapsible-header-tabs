import { jsx as _jsx } from "react/jsx-runtime";
import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { cancelAnimation, Easing, scrollTo, useAnimatedRef, useAnimatedScrollHandler, withTiming } from 'react-native-reanimated';
import { useCollapsibleContext } from './context';
// ─── CollapsibleScrollable ─────────────────────────────────────────────────────
/**
 * Drop-in replacement for `ScrollView` inside a tab scene.
 *
 * Automatically:
 * - Tracks scroll to update the shared `scrollY` context value
 * - Applies `paddingTop` equal to `headerHeight + tabBarHeight`
 * - Registers its ref so the orchestrator can sync scroll on tab switch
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
    const { scrollY, activeTabIndex, headerHeight, minHeaderHeight, tabBarHeight, scrollableRefs, isSnapping, snapThreshold, velocityThreshold, snapDuration, } = useCollapsibleContext();
    const scrollRef = useAnimatedRef();
    React.useEffect(() => {
        scrollableRefs.current.set(tabIndex, scrollRef);
        return () => { scrollableRefs.current.delete(tabIndex); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tabIndex]);
    const collapseRange = headerHeight - minHeaderHeight;
    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            'worklet';
            if (isSnapping.value)
                return;
            if (activeTabIndex.value !== tabIndex)
                return;
            scrollY.value = Math.max(0, Math.min(event.contentOffset.y, collapseRange));
        },
        onBeginDrag: () => {
            'worklet';
            if (isSnapping.value) {
                cancelAnimation(scrollY);
                isSnapping.value = false;
            }
        },
        onEndDrag: (event) => {
            'worklet';
            var _a, _b;
            if (activeTabIndex.value !== tabIndex)
                return;
            const y = event.contentOffset.y;
            if (y <= 0 || y >= collapseRange)
                return;
            const vy = (_b = (_a = event.velocity) === null || _a === void 0 ? void 0 : _a.y) !== null && _b !== void 0 ? _b : 0;
            let target;
            if (vy > velocityThreshold) {
                target = collapseRange;
            }
            else if (vy < -velocityThreshold) {
                target = 0;
            }
            else {
                const nearCollapsed = scrollY.value > collapseRange * 0.5;
                target = nearCollapsed
                    ? (y < collapseRange * (1 - snapThreshold) ? 0 : collapseRange)
                    : (y >= collapseRange * snapThreshold ? collapseRange : 0);
            }
            isSnapping.value = true;
            scrollY.value = withTiming(target, { duration: snapDuration, easing: Easing.out(Easing.quad) }, () => {
                'worklet';
                isSnapping.value = false;
            });
            scrollTo(scrollRef, 0, target, false);
        },
        onMomentumEnd: (event) => {
            'worklet';
            if (isSnapping.value)
                return;
            if (activeTabIndex.value !== tabIndex)
                return;
            const y = event.contentOffset.y;
            if (y > 1 && y < collapseRange - 1) {
                const nearCollapsed = scrollY.value > collapseRange * 0.5;
                const target = nearCollapsed
                    ? (y < collapseRange * (1 - snapThreshold) ? 0 : collapseRange)
                    : (y >= collapseRange * snapThreshold ? collapseRange : 0);
                isSnapping.value = true;
                scrollY.value = withTiming(target, { duration: snapDuration, easing: Easing.out(Easing.quad) }, () => {
                    'worklet';
                    isSnapping.value = false;
                });
                scrollTo(scrollRef, 0, target, false);
            }
        },
    });
    const topPadding = headerHeight + tabBarHeight;
    return (_jsx(Animated.ScrollView, { ref: scrollRef, onScroll: scrollHandler, scrollEventThrottle: 16, contentContainerStyle: [
            styles.contentContainer,
            { paddingTop: topPadding, paddingBottom: contentBottomPadding },
        ], children: children }));
}
// ─── CollapsibleFlashList ──────────────────────────────────────────────────────
/**
 * Drop-in wrapper around `FlashList` for use inside a tab scene.
 *
 * Keeps FlashList's efficient recycling intact while connecting to the
 * shared scroll context via the `renderScrollComponent` prop.
 *
 * Usage:
 * ```tsx
 * renderScene={({ index }) => (
 *   <CollapsibleFlashList
 *     tabIndex={index}
 *     data={myData}
 *     renderItem={renderItem}
 *   />
 * )}
 * ```
 */
export function CollapsibleFlashList({ tabIndex, contentBottomPadding = 32, ...rest }) {
    const { scrollY, activeTabIndex, headerHeight, tabBarHeight, scrollableRefs } = useCollapsibleContext();
    const scrollRef = useAnimatedRef();
    React.useEffect(() => {
        scrollableRefs.current.set(tabIndex, scrollRef);
        return () => {
            scrollableRefs.current.delete(tabIndex);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tabIndex]);
    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (event) => {
            'worklet';
            if (activeTabIndex.value === tabIndex) {
                scrollY.value = event.contentOffset.y;
            }
        },
    });
    const topPadding = headerHeight + tabBarHeight;
    /**
     * Custom scroll component: a plain function component (not forwardRef) because
     * FlashList's renderScrollComponent expects ComponentType<ScrollViewProps>.
     *
     * The scrollRef is captured via closure so ForwardRef is not needed.
     */
    const AnimatedScrollComponent = React.useMemo(() => function CollapsibleAnimatedScroll(props) {
        return (_jsx(Animated.ScrollView, { ...props, 
            // Attach animated ref via callback ref to capture the node
            ref: (node) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                scrollRef.current = node;
                // Also forward if FlashList passed a ref via props
                const propsRef = props.ref;
                if (typeof propsRef === 'function')
                    propsRef(node);
            }, onScroll: scrollHandler, scrollEventThrottle: 16 }));
    }, 
    // scrollHandler is stable across renders (memoized by useAnimatedScrollHandler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []);
    return (_jsx(FlashList, { ...rest, 
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        renderScrollComponent: AnimatedScrollComponent, contentContainerStyle: {
            paddingTop: topPadding,
            paddingBottom: contentBottomPadding,
        } }));
}
const styles = StyleSheet.create({
    contentContainer: {
        flexGrow: 1,
        backgroundColor: "red"
    },
});
//# sourceMappingURL=collapsible-scrollable.js.map