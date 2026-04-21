# react-native-collapsible-header-tabs

Collapsible parallax header with swipeable tabs for React Native. Built on Reanimated v4 + PagerView.

## Requirements

```sh
yarn add react-native-reanimated react-native-pager-view react-native-safe-area-context @shopify/flash-list
```

| Package | Version |
|---------|---------|
| `react-native` | `>= 0.73` |
| `react-native-reanimated` | `>= 4.0` |
| `react-native-pager-view` | `>= 6.0` |

> ⚠️ **Expo Go**: Disable React Compiler in `app.json` — it conflicts with Reanimated worklets.
> ```json
> { "expo": { "experiments": { "reactCompiler": false } } }
> ```

## Install

```sh
npm install react-native-collapsible-header-tabs
```

## Usage

### Basic — ScrollView tabs

```tsx
import { CollapsibleHeaderTabView, CollapsibleScrollable } from 'react-native-collapsible-header-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TABS = [
  { key: 'posts', title: 'Posts' },
  { key: 'media', title: 'Media' },
];

export function ProfileScreen() {
  const insets = useSafeAreaInsets();

  return (
    <CollapsibleHeaderTabView
      tabs={TABS}
      headerHeight={300}
      minHeaderHeight={insets.top + 44}
      renderHeader={() => (
        <View style={{ flex: 1, backgroundColor: '#1a0a4e' }} />
      )}
      renderScene={({ tab, index }) => (
        <CollapsibleScrollable tabIndex={index}>
          <Text>{tab.title} content</Text>
        </CollapsibleScrollable>
      )}
      onTabChange={(i) => console.log('tab:', i)}
    />
  );
}
```

### Virtualized list — FlashList

```tsx
import { CollapsibleFlashList } from 'react-native-collapsible-header-tabs';

renderScene={({ index }) => (
  <CollapsibleFlashList
    tabIndex={index}
    data={myData}
    estimatedItemSize={80}
    keyExtractor={(item) => item.id}
    renderItem={({ item }) => <MyRow item={item} />}
  />
)}
```

### Decorator row

A strip rendered below the tab buttons, inside the sticky tab bar. Height is **auto-measured** — no manual math needed.

```tsx
<CollapsibleHeaderTabView
  ...
  renderTabBarDecorator={() => (
    <View style={{
      height: 24,
      backgroundColor: '#fff',
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
    }} />
  )}
/>
```

### Custom tab bar

```tsx
renderTabBar={({ tabs, activeIndex, onTabPress, scrollX }) => (
  <MyCustomTabBar
    tabs={tabs}
    activeIndex={activeIndex}
    onTabPress={onTabPress}
    scrollX={scrollX} // SharedValue — use for animated indicator
  />
)}
```

## Key props

| Prop | Type | Description |
|------|------|-------------|
| `tabs` | `{ key, title, icon? }[]` | Tab definitions |
| `headerHeight` | `number` | Full expanded header height |
| `minHeaderHeight` | `number` | Collapsed height (default `0`) |
| `tabBarHeight` | `number` | Initial estimate — auto-measured after render (default `48`) |
| `renderHeader` | `(props) => ReactElement` | Header content. `props.scrollY` is a `SharedValue` |
| `renderScene` | `({ tab, index }) => ReactElement` | Tab content — must use `CollapsibleScrollable` or `CollapsibleFlashList` |
| `renderTabBar` | `(props) => ReactElement` | Custom tab bar |
| `renderTabBarDecorator` | `() => ReactNode` | Row below tab buttons, auto-sized |
| `tabBarDecoratorStyle` | `StyleProp<ViewStyle>` | Style for decorator container |
| `onTabChange` | `(index) => void` | Called on tab change |

## License

MIT
