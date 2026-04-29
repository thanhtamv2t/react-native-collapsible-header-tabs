import React, { createContext, useContext, useRef } from 'react';
import type { AnimatedRef } from 'react-native-reanimated';
import Animated, {
  cancelAnimation,
  Easing,
  runOnUI,
  scrollTo,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import type { SnapConfig } from './types';

// ─── Snap defaults ────────────────────────────────────────────────────────────

const SNAP_DEFAULTS = {
  snapThreshold: 0.01,
  velocityThreshold: 100,
  snapDuration: 220,
} satisfies Required<SnapConfig>;

// ─── Context Type ─────────────────────────────────────────────────────────────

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

// ─── Context ──────────────────────────────────────────────────────────────────

const CollapsibleContext = createContext<CollapsibleContextType | null>(null);

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useCollapsibleContext(): CollapsibleContextType {
  const ctx = useContext(CollapsibleContext);
  if (!ctx) {
    throw new Error(
      'useCollapsibleContext must be used within CollapsibleHeaderTabView. ' +
      'Wrap your component tree with <CollapsibleHeaderTabView>.'
    );
  }
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

interface CollapsibleProviderProps {
  children: React.ReactNode;
  headerHeight: number;
  minHeaderHeight: number;
  tabBarHeight: number;
  snapConfig?: SnapConfig;
}

export function CollapsibleProvider({
  children,
  headerHeight,
  minHeaderHeight,
  tabBarHeight,
  snapConfig,
}: CollapsibleProviderProps) {
  const scrollY = useSharedValue(0);
  const scrollX = useSharedValue(0);
  const activeTabIndex = useSharedValue(0);
  const isSnapping = useSharedValue(false);
  const scrollableRefs = useRef<Map<number, AnimatedRef<Animated.ScrollView>>>(new Map());

  // Resolve snap config — null when snap is disabled
  const snapCfg: Required<SnapConfig> | null = snapConfig
    ? {
      snapThreshold: snapConfig.snapThreshold ?? SNAP_DEFAULTS.snapThreshold,
      velocityThreshold: snapConfig.velocityThreshold ?? SNAP_DEFAULTS.velocityThreshold,
      snapDuration: snapConfig.snapDuration ?? SNAP_DEFAULTS.snapDuration,
    }
    : null;

  const collapseRange = headerHeight - minHeaderHeight;

  // ── Snap reaction ─────────────────────────────────────────────────────────
  // Fires on the UI thread in the SAME frame as withTiming's step.
  // Drives ALL registered lists via scrollTo(false) so header and content
  // update together — zero gap, zero glitch.
  useAnimatedReaction(
    () => ({ y: scrollY.value, snapping: isSnapping.value, idx: activeTabIndex.value }),
    ({ y, snapping, idx }) => {
      'worklet';
      if (!snapping) return;
      // Only drive the ACTIVE tab — scrolling all tabs simultaneously causes
      // native scroll contention and makes the UI feel janky/laggy.
      const ref = scrollableRefs.current.get(idx);
      if (ref) scrollTo(ref, 0, y, false);
    }
  );

  // ── startSnap (UI thread) ─────────────────────────────────────────────────
  // NOTE: This function is called from worklets inside CollapsibleScrollable,
  // so it must itself be a worklet-compatible reference. We expose it via
  // context as a plain JS function that dispatches to runOnUI — consumers on
  // the UI thread (scroll handlers) call it directly with 'worklet' inline.
  // The actual withTiming call below IS a worklet; it's called only from
  // inside other worklets.
  const snapDuration = snapCfg?.snapDuration ?? SNAP_DEFAULTS.snapDuration;

  function startSnap(target: number) {
    'worklet';
    isSnapping.value = true;
    scrollY.value = withTiming(
      target,
      { duration: snapDuration, easing: Easing.out(Easing.quad) },
      () => {
        'worklet';
        isSnapping.value = false;
      }
    );
  }

  function cancelSnap() {
    'worklet';
    cancelAnimation(scrollY);
    isSnapping.value = false;
  }

  // ── syncScrollOnTabChange (JS thread) ────────────────────────────────────

  function syncScrollOnTabChange(newIndex: number) {
    const currentCollapse = Math.min(scrollY.value, collapseRange);
    const ref = scrollableRefs.current.get(newIndex);
    if (ref) {
      runOnUI(() => {
        'worklet';
        scrollTo(ref, 0, currentCollapse, false);
      })();
    }
  }

  return (
    <CollapsibleContext.Provider
      value={{
        scrollY,
        scrollX,
        activeTabIndex,
        headerHeight,
        minHeaderHeight,
        tabBarHeight,
        scrollableRefs,
        syncScrollOnTabChange,
        isSnapping,
        snapCfg,
        startSnap,
        cancelSnap,
      }}
    >
      {children}
    </CollapsibleContext.Provider>
  );
}
