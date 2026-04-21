import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, } from 'react-native-reanimated';
import { CollapsibleProvider, useCollapsibleContext } from './context';
import { TabBar } from './tab-bar';
function CollapsibleHeaderTabViewContent({ tabs, renderScene, renderHeader, renderTabBar, headerHeight, minHeaderHeight = 0, tabBarHeight, // kept only for `tabBarProps` forwarding to custom renderTabBar
renderTabBarDecorator, tabBarDecoratorStyle, onTabBarLayout, initialTabIndex = 0, onTabChange, style,
// snapConfig is handled at the provider level; not used inside this component
 }) {
    const { scrollY, scrollX, activeTabIndex, tabBarHeight: contextTabBarHeight, // use context's measured/effective value
    syncScrollOnTabChange, } = useCollapsibleContext();
    const pagerRef = useRef(null);
    const [activeIndex, setActiveIndex] = useState(initialTabIndex);
    // ─── PagerView scroll handler (JS → SharedValue) ──────────────────────────
    const pageScrollHandler = useCallback((e) => {
        scrollX.value = e.nativeEvent.position + e.nativeEvent.offset;
    }, [scrollX]);
    // ─── Tab press ────────────────────────────────────────────────────────────
    const handleTabPress = useCallback((index) => {
        var _a;
        (_a = pagerRef.current) === null || _a === void 0 ? void 0 : _a.setPage(index);
    }, []);
    // ─── Page selected (after swipe/tap settles) ──────────────────────────────
    const handlePageSelected = useCallback((e) => {
        const index = e.nativeEvent.position;
        setActiveIndex(index);
        activeTabIndex.value = index;
        syncScrollOnTabChange(index);
        onTabChange === null || onTabChange === void 0 ? void 0 : onTabChange(index);
    }, [activeTabIndex, syncScrollOnTabChange, onTabChange]);
    // ─── Animated styles ──────────────────────────────────────────────────────
    const collapseRange = headerHeight - minHeaderHeight;
    const headerAnimatedStyle = useAnimatedStyle(() => {
        const translateY = interpolate(scrollY.value, [0, collapseRange], [0, -collapseRange], Extrapolation.CLAMP);
        return { transform: [{ translateY }] };
    });
    const tabBarAnimatedStyle = useAnimatedStyle(() => {
        const translateY = interpolate(scrollY.value, [0, collapseRange], [headerHeight, minHeaderHeight], Extrapolation.CLAMP);
        return { transform: [{ translateY }] };
    });
    // ─── Render ───────────────────────────────────────────────────────────────
    const headerProps = {
        scrollY,
        headerHeight,
        minHeaderHeight,
    };
    const tabBarProps = {
        tabs,
        activeIndex,
        scrollX,
        onTabPress: handleTabPress,
        // Forward the original prop (or context value) to custom renderTabBar
        tabBarHeight: tabBarHeight !== null && tabBarHeight !== void 0 ? tabBarHeight : contextTabBarHeight,
        renderTabBarDecorator,
        tabBarDecoratorStyle,
    };
    return (_jsxs(View, { style: [styles.container, style], children: [_jsx(PagerView, { ref: pagerRef, style: styles.pager, initialPage: initialTabIndex, onPageScroll: pageScrollHandler, onPageSelected: handlePageSelected, children: tabs.map((tab, index) => (_jsx(View, { style: styles.page, collapsable: false, children: renderScene({ tab, index }) }, tab.key))) }), _jsx(Animated.View, { style: [styles.header, { height: headerHeight }, headerAnimatedStyle], pointerEvents: "box-none", children: renderHeader(headerProps) }), _jsx(Animated.View, { style: [styles.tabBar, tabBarAnimatedStyle], onLayout: (e) => onTabBarLayout(e.nativeEvent.layout.height), children: renderTabBar ? (renderTabBar(tabBarProps)) : (_jsx(TabBar, { ...tabBarProps })) })] }));
}
// ─── Public component ─────────────────────────────────────────────────────────
/**
 * CollapsibleHeaderTabView
 *
 * A performant parallax header + sticky tabbar layout for React Native,
 * powered by Reanimated v4 and react-native-pager-view.
 *
 * Features:
 * - Parallax header that collapses on scroll
 * - Tab bar that sticks at the top once header is collapsed
 * - `tabBarHeight` is **optional** — the library measures the real rendered
 *   height automatically (tabs row + any decorator). No manual math needed.
 * - Works with both ScrollView and FlashList
 * - Fully customizable tab bar via `renderTabBar` prop
 *
 * @example
 * ```tsx
 * <CollapsibleHeaderTabView
 *   tabs={[{ key: 'a', title: 'Posts' }, { key: 'b', title: 'Media' }]}
 *   headerHeight={240}
 *   renderHeader={() => <ProfileHeader />}
 *   renderTabBarDecorator={() => (
 *     <View style={{ height: 32, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#fff' }} />
 *   )}
 *   renderScene={({ tab, index }) => (
 *     <CollapsibleScrollable tabIndex={index}>
 *       <MyContent />
 *     </CollapsibleScrollable>
 *   )}
 * />
 * ```
 */
export function CollapsibleHeaderTabView(props) {
    const { headerHeight, minHeaderHeight = 0, tabBarHeight: tabBarHeightProp = 48, snapConfig, } = props;
    // Total measured tab bar height (tabs row + decorator, if any).
    // Starts with the prop value as an initial estimate to avoid a paddingTop
    // jump on the very first frame. Gets updated after onLayout fires.
    const [measuredTabBarHeight, setMeasuredTabBarHeight] = useState(tabBarHeightProp);
    return (_jsx(CollapsibleProvider, { headerHeight: headerHeight, minHeaderHeight: minHeaderHeight, tabBarHeight: measuredTabBarHeight, snapConfig: snapConfig, children: _jsx(CollapsibleHeaderTabViewContent, { ...props, onTabBarLayout: setMeasuredTabBarHeight }) }));
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
    },
    pager: {
        flex: 1,
    },
    page: {
        flex: 1,
    },
    header: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        overflow: 'hidden',
        zIndex: 10,
    },
    tabBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 11,
        overflow: 'hidden',
    },
});
//# sourceMappingURL=collapsible-header-tab-view.js.map