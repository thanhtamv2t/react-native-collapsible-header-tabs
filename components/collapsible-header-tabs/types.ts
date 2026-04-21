import type { FlashListProps } from '@shopify/flash-list';
import type { ReactElement, ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

// ─── Snap Configuration ───────────────────────────────────────────────────────

/**
 * Controls header snap-to-edge behaviour after a scroll gesture ends.
 */
export interface SnapConfig {
  /**
   * Fraction of collapseRange used as the snap threshold.
   * Below this fraction → snap to 0 (expanded); above → snap to collapseRange.
   * Default: 0.01
   */
  snapThreshold?: number;
  /**
   * px/s — if end-drag velocity exceeds this, snap direction is forced by
   * velocity (overrides position threshold).
   * Default: 100
   */
  velocityThreshold?: number;
  /** Duration (ms) of the snap animation. Default: 220 */
  snapDuration?: number;
}

// ─── Tab Definition ───────────────────────────────────────────────────────────

export interface TabDefinition {
  /** Unique key for the tab */
  key: string;
  /** Display title */
  title: string;
  /** Optional icon node */
  icon?: ReactNode;
}

// ─── Scene (Tab Content) ──────────────────────────────────────────────────────

export interface RenderSceneParams {
  tab: TabDefinition;
  index: number;
}

// ─── Header Props ─────────────────────────────────────────────────────────────

export interface CollapsibleHeaderProps {
  /** Main vertical scroll shared value */
  scrollY: SharedValue<number>;
  /** Full (expanded) header height */
  headerHeight: number;
  /** Minimum header height when collapsed */
  minHeaderHeight: number;
}

// ─── TabBar Props ─────────────────────────────────────────────────────────────

export interface TabBarProps {
  tabs: TabDefinition[];
  /** Currently active tab index */
  activeIndex: number;
  /** PagerView scroll position as SharedValue (position + offset) */
  scrollX: SharedValue<number>;
  /** Called when a tab button is pressed */
  onTabPress: (index: number) => void;
  /** Height of the tab bar */
  tabBarHeight: number;
  /** Custom row/decorator underneath the tabs */
  renderTabBarDecorator?: () => ReactNode;
  /** Style for the decorator row container */
  tabBarDecoratorStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

// ─── CollapsibleScrollable Props ──────────────────────────────────────────────

export interface CollapsibleScrollableProps {
  /** Index of this tab (used to register in context) */
  tabIndex: number;
  /** Extra content inset at the bottom */
  contentBottomPadding?: number;
  /** React children */
  children?: ReactElement | ReactElement[];
  /** Any extra ScrollView props */
  // Deliberately kept simple — full ScrollView props can be passed via ...rest in impl
}

// ─── CollapsibleFlashList Props ───────────────────────────────────────────────

export type CollapsibleFlashListProps<T> = Omit<
  FlashListProps<T>,
  'onScroll' | 'scrollEventThrottle' | 'contentContainerStyle' | 'tabIndex'
> & {
  /** Index of this tab (used to register in context) */
  tabIndex: number;
  /** Extra padding at the bottom of the list */
  contentBottomPadding?: number;
};

// ─── Main Component Props ─────────────────────────────────────────────────────

export interface CollapsibleHeaderTabViewProps {
  /** Tab definitions (key + title + optional icon) */
  tabs: TabDefinition[];
  /**
   * Render a scene for each tab.
   * The scene MUST use `CollapsibleScrollable` or `CollapsibleFlashList`
   * as its root scroll container for the sync to work.
   */
  renderScene: (params: RenderSceneParams) => ReactElement;
  /**
   * Render the parallax header.
   * `scrollY` can be used to drive additional animations inside the header.
   */
  renderHeader: (props: CollapsibleHeaderProps) => ReactElement;
  /**
   * Optionally replace the default tab bar with a fully custom one.
   * Receives `TabBarProps` including the animated `scrollX` shared value
   * driven by PagerView swipe position → use it to animate your indicator.
   */
  renderTabBar?: (props: TabBarProps) => ReactElement;
  /** Full (expanded) height of the header in points */
  headerHeight: number;
  /**
   * Minimum height the header collapses to.
   * Set to 0 to fully hide the header. Default: 0
   */
  minHeaderHeight?: number;
  /**
   * Initial height of the tab bar in points. Optional — the library measures the
   * actual rendered height (tabs row + any decorator) via onLayout and keeps
   * CollapsibleScrollable's paddingTop in sync automatically.
   * Providing this avoids a one-frame padding jump on first render. Default: 48
   */
  tabBarHeight?: number;
  /** Custom row/decorator underneath the tabs */
  renderTabBarDecorator?: () => ReactNode;
  /** Style for the decorator row container */
  tabBarDecoratorStyle?: StyleProp<ViewStyle>;
  /** Initially selected tab index. Default: 0 */
  initialTabIndex?: number;
  /** Called when the active tab changes */
  onTabChange?: (index: number) => void;
  /** Style for the outer container */
  style?: StyleProp<ViewStyle>;
  /**
   * Snap-to-edge configuration. When set, the header will animate to the
   * nearest edge (fully expanded or fully collapsed) after a scroll gesture ends.
   * Pass an empty object `{}` to enable snap with default settings.
   * Omit (default) to disable snap.
   */
  snapConfig?: SnapConfig;
}
