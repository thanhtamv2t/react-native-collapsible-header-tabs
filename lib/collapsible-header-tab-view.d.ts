import type { CollapsibleHeaderTabViewProps } from './types';
/**
 * CollapsibleHeaderTabView
 *
 * A performant parallax header + sticky tabbar layout for React Native,
 * powered by Reanimated v4 and react-native-pager-view.
 *
 * Features:
 * - Parallax header that collapses on scroll
 * - Tab bar that sticks at the top once header is collapsed
 * - `tabBarHeight` is **optional** — the library measures the real rendered
 *   height automatically (tabs row + any decorator). No manual math needed.
 * - Works with both ScrollView and FlashList
 * - Fully customizable tab bar via `renderTabBar` prop
 *
 * @example
 * ```tsx
 * <CollapsibleHeaderTabView
 *   tabs={[{ key: 'a', title: 'Posts' }, { key: 'b', title: 'Media' }]}
 *   headerHeight={240}
 *   renderHeader={() => <ProfileHeader />}
 *   renderTabBarDecorator={() => (
 *     <View style={{ height: 32, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#fff' }} />
 *   )}
 *   renderScene={({ tab, index }) => (
 *     <CollapsibleScrollable tabIndex={index}>
 *       <MyContent />
 *     </CollapsibleScrollable>
 *   )}
 * />
 * ```
 */
export declare function CollapsibleHeaderTabView(props: CollapsibleHeaderTabViewProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=collapsible-header-tab-view.d.ts.map