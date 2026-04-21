/**
 * CollapsibleHeaderTabView
 *
 * Drop-in component for a parallax collapsible header with sticky tab bar and
 * swipeable page content. Zero-glitch snap via withTiming + useAnimatedReaction.
 *
 * Supports up to 5 tabs (limited by React hook rules on preceation of refs and
 * handlers). For more tabs, use the useCollapsibleHeader hook directly.
 */

import React, { forwardRef, useRef, useImperativeHandle, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedRef,
  useAnimatedStyle,
} from 'react-native-reanimated';
import PagerView from 'react-native-pager-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCollapsibleHeader } from './useCollapsibleHeader';
import type {
  CollapsibleHeaderTabViewProps,
  CollapsibleHeaderHandle,
} from './types';

// ─── Defaults ────────────────────────────────────────────────────────────────

const DEFAULT_HEADER_HEIGHT = 240;
const DEFAULT_TAB_BAR_HEIGHT = 48;
const MAX_TABS = 5;

// ─── Component ───────────────────────────────────────────────────────────────

export const CollapsibleHeaderTabView = forwardRef<
  CollapsibleHeaderHandle,
  CollapsibleHeaderTabViewProps
>(function CollapsibleHeaderTabView(props, ref) {
  const {
    tabs,
    renderHeader,
    renderTab,
    renderTabBar,
    onTabChange,
    style,
    headerHeight = DEFAULT_HEADER_HEIGHT,
    tabBarHeight = DEFAULT_TAB_BAR_HEIGHT,
    snapThreshold,
    velocityThreshold,
    snapDuration,
  } = props;

  if (tabs.length > MAX_TABS) {
    throw new Error(
      `CollapsibleHeaderTabView supports at most ${MAX_TABS} tabs. ` +
        `For more, use the useCollapsibleHeader hook directly.`,
    );
  }

  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);
  const pagerRef = useRef<PagerView>(null);

  // ── Pre-create refs (React hook rules: fixed count at top level) ──────────
  const r0 = useAnimatedRef<Animated.ScrollView>();
  const r1 = useAnimatedRef<Animated.ScrollView>();
  const r2 = useAnimatedRef<Animated.ScrollView>();
  const r3 = useAnimatedRef<Animated.ScrollView>();
  const r4 = useAnimatedRef<Animated.ScrollView>();
  const allRefs = [r0, r1, r2, r3, r4];
  const scrollRefs = allRefs.slice(0, tabs.length);

  // ── Core hook ─────────────────────────────────────────────────────────────
  const {
    headerY,
    collapseRange,
    topPadding,
    scrollHandlers,
    handleTabPress: _handleTabPress,
    handlePageScroll,
    handlePageSelected: _handlePageSelected,
    collapse,
    expand,
  } = useCollapsibleHeader(
    scrollRefs,
    (idx) => pagerRef.current?.setPage(idx),
    headerHeight,
    tabBarHeight,
    insets.top,
    tabs.length,
    (idx) => {
      setActiveIndex(idx);
      onTabChange?.(idx);
    },
    { snapThreshold, velocityThreshold, snapDuration },
  );

  // ── Imperative handle ─────────────────────────────────────────────────────
  useImperativeHandle(ref, () => ({ collapse, expand, headerY }));

  // ── Animated styles ───────────────────────────────────────────────────────
  const headerAnimStyle = useAnimatedStyle(() => {
    const y = Math.max(0, Math.min(headerY.value, collapseRange));
    return { transform: [{ translateY: -y }] };
  });

  const tabBarAnimStyle = useAnimatedStyle(() => {
    const y = Math.max(0, Math.min(headerY.value, collapseRange));
    return { transform: [{ translateY: headerHeight - y }] };
  });

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleTabPress = (idx: number) => _handleTabPress(idx);

  const handlePageSelected = (e: { nativeEvent: { position: number } }) => {
    _handlePageSelected(e);
  };

  // ── Content container style (common for all tabs) ─────────────────────────
  const contentContainerStyle = {
    paddingTop: topPadding,
    paddingBottom: tabBarHeight,
    minHeight: topPadding + collapseRange + 200,
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.container, style]}>
      {/* Pager */}
      <PagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={0}
        onPageScroll={handlePageScroll}
        onPageSelected={handlePageSelected}
      >
        {tabs.map((tab, i) => (
          <View key={tab.key} style={styles.page} collapsable={false}>
            {renderTab({
              tab,
              index: i,
              scrollProps: {
                ref: scrollRefs[i],
                onScroll: scrollHandlers[i],
                scrollEventThrottle: 1,
                contentContainerStyle,
              },
            })}
          </View>
        ))}
      </PagerView>

      {/* Collapsible header */}
      <Animated.View
        style={[styles.header, { height: headerHeight }, headerAnimStyle]}
        pointerEvents="box-none"
      >
        {renderHeader(
          // animatedIndex: 0 = expanded, 1 = collapsed — for parallax effects
          headerY as any, // typed as SharedValue<number> in public API
        )}
      </Animated.View>

      {/* Sticky tab bar */}
      {renderTabBar ? (
        <Animated.View style={[styles.tabBar, { height: tabBarHeight }, tabBarAnimStyle]}>
          {renderTabBar({ tabs, activeIndex, onTabPress: handleTabPress })}
        </Animated.View>
      ) : (
        <Animated.View
          style={[styles.tabBar, { height: tabBarHeight }, tabBarAnimStyle]}
        >
          <View style={styles.tabRow}>
            {tabs.map((tab, i) => (
              <TouchableOpacity
                key={tab.key}
                testID={`tab-${tab.key}`}
                style={styles.tab}
                activeOpacity={0.7}
                onPress={() => handleTabPress(i)}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    activeIndex === i && styles.tabLabelActive,
                  ]}
                >
                  {tab.title}
                </Text>
                {activeIndex === i && (
                  <View style={styles.tabIndicator} />
                )}
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.tabDivider} />
        </Animated.View>
      )}
    </View>
  );
});

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1 },
  pager: { flex: 1 },
  page: { flex: 1 },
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
    backgroundColor: '#fff',
    zIndex: 11,
    overflow: 'hidden',
  },
  tabRow: { flexDirection: 'row', flex: 1 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 14, color: '#aaa', fontWeight: '500' },
  tabLabelActive: { color: '#000', fontWeight: '700' },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    height: 2,
    backgroundColor: '#000',
    borderRadius: 1,
  },
  tabDivider: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#e0e0e0',
  },
});
