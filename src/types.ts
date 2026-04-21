import type { ReactNode } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import type { StyleProp, ViewStyle } from 'react-native';

// ─── Tab definition ──────────────────────────────────────────────────────────

export interface TabDefinition {
  /** Unique key for the tab. */
  key: string;
  /** Label rendered in the tab bar. */
  title: string;
}

// ─── Config knobs ─────────────────────────────────────────────────────────────

export interface CollapsibleHeaderConfig {
  /**
   * Height of the collapsible header in logical pixels.
   * @default 240
   */
  headerHeight?: number;

  /**
   * Height of the sticky tab bar in logical pixels.
   * @default 48
   */
  tabBarHeight?: number;

  /**
   * Pull distance (as a fraction of `collapseRange`) required to trigger a snap.
   * Small values (0.1–0.2) feel responsive; larger values require a deliberate pull.
   * Measured from the nearest edge, so both snap and unsnap require the same effort.
   * @default 0.15
   */
  snapThreshold?: number;

  /**
   * Minimum scroll velocity (pts/s) to override the position-based snap decision.
   * A fling faster than this will always snap in the direction of motion.
   * @default 100
   */
  velocityThreshold?: number;

  /**
   * Duration of the snap `withTiming` animation in milliseconds.
   * @default 220
   */
  snapDuration?: number;
}

// ─── Main component props ─────────────────────────────────────────────────────

export interface CollapsibleHeaderTabViewProps extends CollapsibleHeaderConfig {
  /** Tab definitions (key + title). */
  tabs: TabDefinition[];

  /**
   * Render prop for the collapsible header content.
   * Receives `animatedIndex` (0 = expanded, 1 = collapsed) for paralllax effects.
   */
  renderHeader: (animatedIndex: SharedValue<number>) => ReactNode;

  /**
   * Render prop for each tab's scrollable content.
   * Must return an `Animated.ScrollView` (or `Animated.FlatList`) with the
   * provided `ref`, `onScroll`, `scrollEventThrottle={1}`, and `contentContainerStyle`.
   */
  renderTab: (args: {
    tab: TabDefinition;
    index: number;
    scrollProps: TabScrollProps;
  }) => ReactNode;

  /**
   * Custom tab bar renderer. If omitted, the built-in tab bar is used.
   */
  renderTabBar?: (args: {
    tabs: TabDefinition[];
    activeIndex: number;
    onTabPress: (index: number) => void;
  }) => ReactNode;

  /** Called when the active tab index changes. */
  onTabChange?: (index: number) => void;

  /** Style applied to the outermost container. */
  style?: StyleProp<ViewStyle>;
}

// ─── Scroll props injected into each tab ─────────────────────────────────────

export interface TabScrollProps {
  /** Attach to `Animated.ScrollView` / `Animated.FlatList`. */
  ref: unknown;
  /** Attach to `onScroll`. */
  onScroll: unknown;
  /** Always set to 1 — required by Reanimated worklet handlers. */
  scrollEventThrottle: 1;
  /**
   * Pre-computed `contentContainerStyle` with correct `paddingTop` and
   * `minHeight` so the list always has enough room to scroll the collapse range.
   */
  contentContainerStyle: {
    paddingTop: number;
    paddingBottom: number;
    minHeight: number;
  };
}

// ─── Imperative handle ────────────────────────────────────────────────────────

export interface CollapsibleHeaderHandle {
  /** Programmatically collapse the header (animated). */
  collapse: () => void;
  /** Programmatically expand the header (animated). */
  expand: () => void;
  /** Shared value: 0 = expanded, collapseRange = collapsed. */
  headerY: SharedValue<number>;
}
