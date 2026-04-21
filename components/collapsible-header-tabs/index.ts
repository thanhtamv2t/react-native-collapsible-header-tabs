// ─── Main Components ──────────────────────────────────────────────────────────
export { CollapsibleHeaderTabView } from './collapsible-header-tab-view';
export { CollapsibleFlashList, CollapsibleScrollable } from './collapsible-scrollable';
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
