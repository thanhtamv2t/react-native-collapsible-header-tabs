// ─── Main Components ──────────────────────────────────────────────────────────
export { CollapsibleHeaderTabView } from './collapsible-header-tab-view';
export { CollapsibleScrollable, useCollapsibleScrollHandler } from './collapsible-scrollable';
export { TabBar } from './tab-bar';

// ─── Context & Hooks (for advanced usage) ─────────────────────────────────────
export { useCollapsibleContext } from './context';
export { usePagerScrollHandler } from './use-pager-scroll-handler';

// ─── Types ────────────────────────────────────────────────────────────────────
export type {
  CollapsibleFlashListProps,
  CollapsibleHeaderProps,
  CollapsibleHeaderTabViewProps,
  CollapsibleScrollableProps,
  RenderSceneParams,
  SnapConfig,
  TabBarProps,
  TabDefinition,
} from './types';

// ─── Optional: FlashList ──────────────────────────────────────────────────────
// CollapsibleFlashList is NOT exported from the main barrel to avoid forcing
// @shopify/flash-list as a hard dependency for all users.
// Import separately when needed:
//
//   import { CollapsibleFlashList } from 'react-native-collapsible-header-tabs/flash-list';
