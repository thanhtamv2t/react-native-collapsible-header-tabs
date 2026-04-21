/**
 * CollapsibleHeaderTabView
 *
 * Drop-in component for a parallax collapsible header with sticky tab bar and
 * swipeable page content. Zero-glitch snap via withTiming + useAnimatedReaction.
 *
 * Supports up to 5 tabs (limited by React hook rules on preceation of refs and
 * handlers). For more tabs, use the useCollapsibleHeader hook directly.
 */
import React from 'react';
import type { CollapsibleHeaderTabViewProps, CollapsibleHeaderHandle } from './types';
export declare const CollapsibleHeaderTabView: React.ForwardRefExoticComponent<CollapsibleHeaderTabViewProps & React.RefAttributes<CollapsibleHeaderHandle>>;
//# sourceMappingURL=CollapsibleHeaderTabView.d.ts.map