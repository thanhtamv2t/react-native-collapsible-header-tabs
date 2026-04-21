import type { TabBarProps } from './types';
/**
 * Default TabBar component.
 *
 * Features:
 * - Animated underline indicator that tracks the PagerView swipe (`scrollX`)
 * - Each tab button dispatches `onTabPress`
 * - Horizontally scrollable for many tabs
 * - Fully replaceable via `CollapsibleHeaderTabView.renderTabBar`
 */
export declare function TabBar({ tabs, activeIndex, scrollX, onTabPress, tabBarHeight, style, renderTabBarDecorator, tabBarDecoratorStyle, }: TabBarProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=tab-bar.d.ts.map