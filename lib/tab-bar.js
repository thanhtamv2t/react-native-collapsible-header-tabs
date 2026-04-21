import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, } from 'react-native-reanimated';
/**
 * Default TabBar component.
 *
 * Features:
 * - Animated underline indicator that tracks the PagerView swipe (`scrollX`)
 * - Each tab button dispatches `onTabPress`
 * - Horizontally scrollable for many tabs
 * - Fully replaceable via `CollapsibleHeaderTabView.renderTabBar`
 */
export function TabBar({ tabs, activeIndex, scrollX, onTabPress, tabBarHeight, style, renderTabBarDecorator, tabBarDecoratorStyle, }) {
    // Store tab layout measurements in plain JS arrays (not SharedValue)
    // We only need them for initial indicator positioning on mount
    const tabWidthsRef = useRef(tabs.map(() => 0));
    const tabOffsetsRef = useRef(tabs.map(() => 0));
    // Shared values for indicator driven by measured layouts
    const tabWidths = useSharedValue(tabs.map(() => 0));
    const tabOffsets = useSharedValue(tabs.map(() => 0));
    const handleTabLayout = (index) => (e) => {
        const { width, x } = e.nativeEvent.layout;
        // Update plain ref first
        tabWidthsRef.current[index] = width;
        tabOffsetsRef.current[index] = x;
        // Then update shared values via direct assignment (Reanimated v4 style)
        const newWidths = [...tabWidthsRef.current];
        const newOffsets = [...tabOffsetsRef.current];
        tabWidths.value = newWidths;
        tabOffsets.value = newOffsets;
    };
    const indicatorStyle = useAnimatedStyle(() => {
        var _a, _b;
        const offsets = tabOffsets.value;
        const widths = tabWidths.value;
        if (offsets.length === 0 || widths.length === 0) {
            return { left: 0, width: 0 };
        }
        const inputRange = tabs.map((_, i) => i);
        // Clamp scrollX to valid range
        const clampedX = Math.max(0, Math.min(scrollX.value, tabs.length - 1));
        // Need at least 2 points to interpolate; handle edge cases
        if (inputRange.length < 2) {
            return { left: (_a = offsets[0]) !== null && _a !== void 0 ? _a : 0, width: (_b = widths[0]) !== null && _b !== void 0 ? _b : 0 };
        }
        const left = interpolate(clampedX, inputRange, offsets);
        const width = interpolate(clampedX, inputRange, widths);
        return { left, width };
    });
    return (_jsxs(View, { style: [styles.container, style], children: [_jsxs(ScrollView, { horizontal: true, showsHorizontalScrollIndicator: false, bounces: false, contentContainerStyle: styles.scrollContent, children: [tabs.map((tab, index) => {
                        const isActive = activeIndex === index;
                        return (_jsxs(TouchableOpacity, { onLayout: handleTabLayout(index), onPress: () => onTabPress(index), style: styles.tabButton, activeOpacity: 0.7, children: [tab.icon && (_jsx(View, { style: styles.tabIcon, children: tab.icon })), _jsx(Text, { style: [
                                        styles.tabLabel,
                                        isActive ? styles.tabLabelActive : styles.tabLabelInactive,
                                    ], children: tab.title })] }, tab.key));
                    }), _jsx(Animated.View, { style: [styles.indicator, indicatorStyle] })] }), renderTabBarDecorator && (_jsx(View, { style: tabBarDecoratorStyle, children: renderTabBarDecorator() }))] }));
}
const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        overflow: 'hidden',
    },
    scrollContent: {
        flexDirection: 'row',
        alignItems: 'stretch',
        position: 'relative',
        paddingHorizontal: 4,
    },
    tabButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 6,
    },
    tabIcon: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabLabel: {
        fontSize: 14,
        fontWeight: '500',
        letterSpacing: 0.2,
    },
    tabLabelActive: {
        color: '#000',
    },
    tabLabelInactive: {
        color: '#888',
    },
    indicator: {
        position: 'absolute',
        bottom: 0,
        height: 2,
        borderRadius: 1,
        backgroundColor: '#000',
    },
});
//# sourceMappingURL=tab-bar.js.map