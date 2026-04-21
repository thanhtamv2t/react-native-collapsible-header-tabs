import { useEvent, useHandler } from 'react-native-reanimated';

// ─── Event type mirroring PagerView's native onPageScroll ─────────────────────

interface PagerScrollEvent {
  eventName: string;
  position: number;
  offset: number;
}

type PagerScrollHandlers = {
  onPageScroll?: (event: PagerScrollEvent, context: Record<string, unknown>) => void;
};

/**
 * Bridge hook: routes PagerView `onPageScroll` events into a Reanimated worklet.
 *
 * This avoids the JS-bridge latency of `PagerViewOnPageScrollEvent` callbacks,
 * allowing the tab indicator animation to run at full UI-thread speed.
 *
 * Usage:
 * ```tsx
 * const handler = usePagerScrollHandler({
 *   onPageScroll: (e) => {
 *     'worklet';
 *     scrollX.value = e.position + e.offset;
 *   },
 * });
 *
 * <AnimatedPagerView onPageScroll={handler} />
 * ```
 */
export function usePagerScrollHandler(
  handlers: PagerScrollHandlers,
  dependencies?: unknown[]
) {
  const { context, doDependenciesDiffer } = useHandler(handlers, dependencies);

  return useEvent(
    (event: PagerScrollEvent) => {
      'worklet';
      const { onPageScroll } = handlers;
      if (onPageScroll && event.eventName.endsWith('onPageScroll')) {
        onPageScroll(event, context);
      }
    },
    ['onPageScroll'],
    doDependenciesDiffer
  );
}
