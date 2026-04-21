import type { CollapsibleFlashListProps, CollapsibleScrollableProps } from './types';
/**
 * Drop-in replacement for `ScrollView` inside a tab scene.
 *
 * Automatically:
 * - Tracks scroll to update the shared `scrollY` context value
 * - Applies `paddingTop` equal to `headerHeight + tabBarHeight`
 * - Registers its ref so the orchestrator can sync scroll on tab switch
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
export declare function CollapsibleFlashList<T>({ tabIndex, contentBottomPadding, ...rest }: CollapsibleFlashListProps<T>): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=collapsible-scrollable.d.ts.map