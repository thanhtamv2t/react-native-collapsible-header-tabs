import type { CollapsibleScrollableProps } from './types';
export declare function useCollapsibleScrollHandler(tabIndex: number): import("react-native-reanimated").ScrollHandlerProcessed<Record<string, unknown>>;
/**
 * Drop-in replacement for `ScrollView` inside a tab scene.
 *
 * Automatically:
 * - Tracks scroll to update the shared `scrollY` context value
 * - Applies `paddingTop` equal to `headerHeight + tabBarHeight`
 * - Registers its ref so the orchestrator can sync scroll on tab switch
 * - Participates in snap-to-edge logic when `snapConfig` is provided
 *
 * For custom scroll components (MasonryList, FlatList wrappers, etc.), use
 * `useCollapsibleScrollHandler` directly instead of wrapping in this component.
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
export declare function CollapsibleScrollable({ tabIndex, children, contentBottomPadding, }: CollapsibleScrollableProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=collapsible-scrollable.d.ts.map