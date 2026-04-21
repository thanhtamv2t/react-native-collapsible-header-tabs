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
export declare function usePagerScrollHandler(handlers: PagerScrollHandlers, dependencies?: unknown[]): import("react-native-reanimated").EventHandlerProcessed<PagerScrollEvent, never>;
export {};
//# sourceMappingURL=use-pager-scroll-handler.d.ts.map