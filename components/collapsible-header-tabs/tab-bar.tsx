import React, { useRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import type { TabBarProps } from './types';

/**
 * Default TabBar component.
 *
 * Features:
 * - Animated underline indicator that tracks the PagerView swipe (`scrollX`)
 * - Each tab button dispatches `onTabPress`
 * - Horizontally scrollable for many tabs
 * - Fully replaceable via `CollapsibleHeaderTabView.renderTabBar`
 */
export function TabBar({
  tabs,
  activeIndex,
  scrollX,
  onTabPress,
  tabBarHeight,
  style,
  renderTabBarDecorator,
  tabBarDecoratorStyle,
}: TabBarProps) {
  // Store tab layout measurements in plain JS arrays (not SharedValue)
  // We only need them for initial indicator positioning on mount
  const tabWidthsRef = useRef<number[]>(tabs.map(() => 0));
  const tabOffsetsRef = useRef<number[]>(tabs.map(() => 0));

  // Shared values for indicator driven by measured layouts
  const tabWidths = useSharedValue<number[]>(tabs.map(() => 0));
  const tabOffsets = useSharedValue<number[]>(tabs.map(() => 0));

  const handleTabLayout = (index: number) => (e: LayoutChangeEvent) => {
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
      return { left: offsets[0] ?? 0, width: widths[0] ?? 0 };
    }

    const left = interpolate(clampedX, inputRange, offsets);
    const width = interpolate(clampedX, inputRange, widths);

    return { left, width };
  });

  return (
    <View style={[styles.container, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabs.map((tab, index) => {
          const isActive = activeIndex === index;
          return (
            <TouchableOpacity
              key={tab.key}
              onLayout={handleTabLayout(index)}
              onPress={() => onTabPress(index)}
              style={styles.tabButton}
              activeOpacity={0.7}
            >
              {tab.icon && (
                <View style={styles.tabIcon}>{tab.icon}</View>
              )}
              <Text
                style={[
                  styles.tabLabel,
                  isActive ? styles.tabLabelActive : styles.tabLabelInactive,
                ]}
              >
                {tab.title}
              </Text>
            </TouchableOpacity>
          );
        })}

        {/* Animated underline indicator */}
        <Animated.View style={[styles.indicator, indicatorStyle]} />
      </ScrollView>

      {renderTabBarDecorator && (
        <View style={tabBarDecoratorStyle}>
          {renderTabBarDecorator()}
        </View>
      )}

    </View>
  );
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
