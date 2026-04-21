# react-native-collapsible-header-tabs

Zero-glitch collapsible parallax header with swipeable tab pages for React Native.

Built on **Reanimated v4** `withTiming` + `useAnimatedReaction` for frame-perfect synchronization between the header position and scroll content — no gaps, no stuttering, no jank.

Tested with **Maestro** on iPhone 16 Pro (iOS 18.5).

---

## Features

- ✅ **Frame-perfect sync** — header and list update in the same UI thread frame
- ✅ **Velocity-aware snap** — light fling snaps immediately; slow drag uses position threshold
- ✅ **Asymmetric threshold** — expand and collapse both require the same small pull distance
- ✅ **Zero re-render snapping** — all animation runs on the UI thread via Reanimated worklets
- ✅ **Tab switch without jump** — inactive tabs are pre-positioned before the transition starts
- ✅ **Interruptible** — grabbing during a snap immediately resumes manual control
- ✅ **Imperative API** — programmatically `collapse()` / `expand()` from a ref
- ✅ **Render props** — full control over header content, tab content, and tab bar UI
- ✅ **TypeScript** — fully typed

---

## Installation

```sh
# npm
npm install react-native-collapsible-header-tabs

# yarn
yarn add react-native-collapsible-header-tabs
```

### Peer dependencies

```sh
yarn add react-native-reanimated react-native-pager-view react-native-safe-area-context
```

Supported versions:

| Package | Min version |
|---------|-------------|
| `react-native` | `>= 0.73` |
| `react-native-reanimated` | `>= 3.0` (v4 recommended) |
| `react-native-pager-view` | `>= 6.0` |
| `react-native-safe-area-context` | `>= 4.0` |

---

## Quick start

```tsx
import React, { useRef } from 'react';
import { View, Text, Image } from 'react-native';
import Animated from 'react-native-reanimated';
import {
  CollapsibleHeaderTabView,
  type CollapsibleHeaderHandle,
} from 'react-native-collapsible-header-tabs';

const TABS = [
  { key: 'posts', title: 'Posts' },
  { key: 'photos', title: 'Photos' },
  { key: 'likes', title: 'Likes' },
];

export function ProfileScreen() {
  const headerRef = useRef<CollapsibleHeaderHandle>(null);

  return (
    <CollapsibleHeaderTabView
      ref={headerRef}
      tabs={TABS}
      headerHeight={300}
      snapThreshold={0.15}

      renderHeader={(headerY) => (
        <View style={{ flex: 1, backgroundColor: '#1a0a4e' }}>
          <Image source={{ uri: '...' }} style={{ flex: 1 }} />
        </View>
      )}

      renderTab={({ tab, scrollProps }) => (
        <Animated.ScrollView
          ref={scrollProps.ref as any}
          onScroll={scrollProps.onScroll as any}
          scrollEventThrottle={scrollProps.scrollEventThrottle}
          contentContainerStyle={scrollProps.contentContainerStyle}
          directionalLockEnabled
        >
          {/* Your tab content */}
          <Text>{tab.title} content</Text>
        </Animated.ScrollView>
      )}

      onTabChange={(index) => console.log('Active tab:', index)}
    />
  );
}
```

---

## API

### `<CollapsibleHeaderTabView>`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `tabs` | `TabDefinition[]` | **required** | Array of `{ key, title }`. Max 5 tabs. |
| `renderHeader` | `(headerY: SharedValue<number>) => ReactNode` | **required** | Header content. `headerY`: 0 = expanded, `collapseRange` = collapsed. |
| `renderTab` | `(args: RenderTabArgs) => ReactNode` | **required** | Tab content. Spread `scrollProps` onto your `Animated.ScrollView`. |
| `renderTabBar` | `(args: RenderTabBarArgs) => ReactNode` | built-in | Custom tab bar. Receives `tabs`, `activeIndex`, `onTabPress`. |
| `headerHeight` | `number` | `240` | Height of the collapsible header in pts. |
| `tabBarHeight` | `number` | `48` | Height of the sticky tab bar in pts. |
| `snapThreshold` | `number` | `0.01` | Pull fraction (0–1) needed to trigger snap. ~1% means any directional swipe snaps immediately. Measured from nearest edge. |
| `velocityThreshold` | `number` | `100` | Min velocity (pts/s) to snap in the direction of motion. |
| `snapDuration` | `number` | `220` | Snap animation duration in ms. |
| `onTabChange` | `(index: number) => void` | — | Called when active tab changes. |
| `style` | `StyleProp<ViewStyle>` | — | Container style. |

### `CollapsibleHeaderHandle` (ref)

```ts
interface CollapsibleHeaderHandle {
  collapse: () => void;           // animate header to collapsed
  expand: () => void;             // animate header to expanded
  headerY: SharedValue<number>;   // 0 = expanded, collapseRange = collapsed
}
```

### `renderTab` args

```ts
interface RenderTabArgs {
  tab: TabDefinition;      // { key, title }
  index: number;
  scrollProps: {
    ref: unknown;                       // pass to Animated.ScrollView ref={}
    onScroll: unknown;                  // pass to Animated.ScrollView onScroll={}
    scrollEventThrottle: 1;             // always 1 (Reanimated requirement)
    contentContainerStyle: {
      paddingTop: number;
      paddingBottom: number;
      minHeight: number;
    };
  };
}
```

> **Important**: Always spread `scrollProps` exactly as shown. `scrollEventThrottle={1}` is required by Reanimated for smooth worklet-driven animations.

---

## How it works

### The glitch problem

Every previous approach suffers from a **1-frame gap**:

```
❌ scrollTo(false) + withSpring(headerY):
   Frame 0: list jumps to snapTarget instantly
   Frame 1: headerY starts spring from startPos
   → Header lags 1 frame → visible gap between header bottom and content top

❌ scrollTo(true) + onScroll → headerY:
   scrollTo fires onScroll events async
   → discrete jumps during slow scroll (scrollEventThrottle skips frames)
```

### The solution

```
✅ withTiming(headerY) + useAnimatedReaction → scrollTo(false):

   UI thread, every frame:
     1. withTiming steps headerY by Δ
     2. useAnimatedReaction fires in the SAME frame
     3. scrollTo(activeRef, headerY, false) — instant, no events
     4. Both header translateY and list contentOffset = headerY
   → Zero gap. Always. Every frame.
```

The `onScroll` guard prevents feedback loops:

```ts
onScroll: (e) => {
  'worklet';
  if (isSnapping.value) return;  // ← scrollTo would re-trigger without this
  headerY.value = clamp(e.contentOffset.y);
}
```

### Tab switch without jump

- **Tap**: `scrollTo(destRef, headerY.value, false)` is called on the UI thread *before* `PagerView.setPage()` — the destination page is at the correct position when it slides in.
- **Swipe**: on the first frame of the swipe gesture (`offset > 0.01`), all inactive tabs are pre-positioned to `headerY.value`.

---

## FlashList / FlatList

Use `Animated.FlatList` from Reanimated instead of `Animated.ScrollView`:

```tsx
import Animated from 'react-native-reanimated';

renderTab={({ tab, scrollProps }) => (
  <Animated.FlatList
    ref={scrollProps.ref as any}
    onScroll={scrollProps.onScroll as any}
    scrollEventThrottle={scrollProps.scrollEventThrottle}
    contentContainerStyle={scrollProps.contentContainerStyle}
    directionalLockEnabled
    data={myData}
    renderItem={renderItem}
    keyExtractor={(item) => item.id}
  />
)}
```

---

## Limitations

- **Max 5 tabs** — React hook rules prohibit creating refs/handlers in loops, so 5 are pre-created. The `useCollapsibleHeader` hook is exported for custom implementations beyond this limit.
- **Android**: Tested primarily on iOS. `PagerView` `onPageScroll` callback behavior may differ on Android — verify swipe pre-positioning.
- **Horizontal ScrollView inside tabs**: Not supported in the same scroll hierarchy.

---

## License

MIT © Your Name
