import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import Animated, { useAnimatedRef, useAnimatedScrollHandler } from 'react-native-reanimated';
import { useCollapsibleContext } from './context';
import type { CollapsibleFlashListProps, CollapsibleScrollableProps } from './types';

// ─── Shared scroll-handler builder ────────────────────────────────────────────
//
// Implements the same snap architecture as the old version:
//
//   DRAG mode  (isSnapping = false):
//     onScroll → scrollY   (scroll drives header — zero lag)
//
//   SNAP mode  (isSnapping = true):
//     startSnap → withTiming(scrollY) → useAnimatedReaction → scrollTo(allRefs)
//     Both header translateY and list contentOffset update in the SAME UI frame.
//     → Zero gap. Zero glitch.
//
// Snap is only active when the context exposes a non-null `snapCfg`.

function useCollapsibleScrollHandler(tabIndex: number) {
  const {
    scrollY,
    activeTabIndex,
    isSnapping,
    snapCfg,
    startSnap,
    cancelSnap,
    headerHeight,
    minHeaderHeight,
  } = useCollapsibleContext();

  const collapseRange = headerHeight - minHeaderHeight;

  return useAnimatedScrollHandler({
    // ── onBeginDrag ─────────────────────────────────────────────────────────
    // If a snap animation is running, let the user cancel it immediately.
    onBeginDrag: () => {
      'worklet';
      if (isSnapping.value) {
        cancelSnap();
      }
    },

    // ── onScroll ────────────────────────────────────────────────────────────
    // Only the active tab drives the shared scrollY while NOT snapping.
    onScroll: (event) => {
      'worklet';
      if (isSnapping.value) return;         // snap is driving scrollY — ignore
      if (activeTabIndex.value !== tabIndex) return; // not the active tab
      scrollY.value = Math.max(0, Math.min(event.contentOffset.y, collapseRange));
    },

    // ── onEndDrag ───────────────────────────────────────────────────────────
    // Velocity-aware snap decision, identical to the old version logic.
    onEndDrag: (event) => {
      'worklet';
      if (!snapCfg) return;                 // snap disabled
      if (activeTabIndex.value !== tabIndex) return;

      const y = event.contentOffset.y;
      if (y <= 0 || y >= collapseRange) return; // already at an edge

      const vy = event.velocity?.y ?? 0;
      const { snapThreshold, velocityThreshold } = snapCfg;

      let target: number;
      if (vy > velocityThreshold) {
        // Fast downward swipe → collapse
        target = collapseRange;
      } else if (vy < -velocityThreshold) {
        // Fast upward swipe → expand
        target = 0;
      } else {
        // Position-based: asymmetric threshold from the nearest edge
        const nearCollapsed = scrollY.value > collapseRange * 0.5;
        target = nearCollapsed
          ? (y < collapseRange * (1 - snapThreshold) ? 0 : collapseRange)
          : (y >= collapseRange * snapThreshold ? collapseRange : 0);
      }

      startSnap(target);
    },

    // ── onMomentumEnd ───────────────────────────────────────────────────────
    // Safety net: if momentum scroll leaves the header in a mid-state, snap it.
    onMomentumEnd: (event) => {
      'worklet';
      if (!snapCfg) return;
      if (isSnapping.value) return;         // snap already in progress
      if (activeTabIndex.value !== tabIndex) return;

      const y = event.contentOffset.y;
      if (y > 1 && y < collapseRange - 1) {
        const { snapThreshold } = snapCfg;
        const nearCollapsed = scrollY.value > collapseRange * 0.5;
        const target = nearCollapsed
          ? (y < collapseRange * (1 - snapThreshold) ? 0 : collapseRange)
          : (y >= collapseRange * snapThreshold ? collapseRange : 0);
        startSnap(target);
      }
    },
  });
}

// ─── CollapsibleScrollable ─────────────────────────────────────────────────────

/**
 * Drop-in replacement for `ScrollView` inside a tab scene.
 *
 * Automatically:
 * - Tracks scroll to update the shared `scrollY` context value
 * - Applies `paddingTop` equal to `headerHeight + tabBarHeight`
 * - Registers its ref so the orchestrator can sync scroll on tab switch
 * - Participates in snap-to-edge logic when `snapConfig` is provided to
 *   `CollapsibleHeaderTabView`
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
export function CollapsibleScrollable({
  tabIndex,
  children,
  contentBottomPadding = 32,
}: CollapsibleScrollableProps) {
  const { headerHeight, tabBarHeight, scrollableRefs } = useCollapsibleContext();

  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  // Register this ref so the orchestrator can programmatically sync scroll
  React.useEffect(() => {
    scrollableRefs.current.set(tabIndex, scrollRef);
    return () => {
      scrollableRefs.current.delete(tabIndex);
    };
    // scrollRef identity is stable from useAnimatedRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabIndex]);

  const scrollHandler = useCollapsibleScrollHandler(tabIndex);

  const topPadding = headerHeight + tabBarHeight;

  return (
    <Animated.ScrollView
      ref={scrollRef}
      onScroll={scrollHandler}
      scrollEventThrottle={16}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingTop: topPadding, paddingBottom: contentBottomPadding },
      ]}
    >
      {children}
    </Animated.ScrollView>
  );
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
export function CollapsibleFlashList<T>({
  tabIndex,
  contentBottomPadding = 32,
  ...rest
}: CollapsibleFlashListProps<T>) {
  const { headerHeight, tabBarHeight, scrollableRefs } = useCollapsibleContext();

  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  React.useEffect(() => {
    scrollableRefs.current.set(tabIndex, scrollRef);
    return () => {
      scrollableRefs.current.delete(tabIndex);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabIndex]);

  const scrollHandler = useCollapsibleScrollHandler(tabIndex);

  const topPadding = headerHeight + tabBarHeight;

  /**
   * Custom scroll component: a plain function component (not forwardRef) because
   * FlashList's renderScrollComponent expects ComponentType<ScrollViewProps>.
   *
   * The scrollRef is captured via closure so ForwardRef is not needed.
   */
  const AnimatedScrollComponent = React.useMemo(
    () =>
      function CollapsibleAnimatedScroll(props: React.ComponentProps<typeof ScrollView>) {
        return (
          <Animated.ScrollView
            {...props}
            // Attach animated ref via callback ref to capture the node
            ref={(node) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (scrollRef as any).current = node;
              // Also forward if FlashList passed a ref via props
              const propsRef = (props as { ref?: React.Ref<unknown> }).ref;
              if (typeof propsRef === 'function') propsRef(node);
            }}
            onScroll={scrollHandler}
            scrollEventThrottle={16}
          />
        );
      },
    // scrollHandler is stable across renders (memoized by useAnimatedScrollHandler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <FlashList<T>
      {...rest}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      renderScrollComponent={AnimatedScrollComponent as any}
      contentContainerStyle={{
        paddingTop: topPadding,
        paddingBottom: contentBottomPadding,
      }}
    />
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    flexGrow: 1,
  },
});
