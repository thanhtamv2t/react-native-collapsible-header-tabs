/**
 * CollapsibleFlashList
 *
 * Optional FlashList wrapper for use inside CollapsibleHeaderTabView tab scenes.
 * This is a SEPARATE import so that @shopify/flash-list is NOT required unless
 * you explicitly use this component.
 *
 * Usage:
 * ```tsx
 * import { CollapsibleFlashList } from 'react-native-collapsible-header-tabs/flash-list';
 *
 * renderScene={({ index }) => (
 *   <CollapsibleFlashList
 *     tabIndex={index}
 *     data={myData}
 *     keyExtractor={(item) => item.id}
 *     estimatedItemSize={80}
 *     renderItem={({ item }) => <MyRow item={item} />}
 *   />
 * )}
 * ```
 */
import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { ScrollView } from 'react-native';
import Animated, { useAnimatedRef } from 'react-native-reanimated';
import { useCollapsibleContext } from './context';
import { useCollapsibleScrollHandler } from './collapsible-scrollable';
import type { CollapsibleFlashListProps } from './types';

export function CollapsibleFlashList<T>({
  tabIndex,
  contentBottomPadding = 32,
  ...rest
}: CollapsibleFlashListProps<T>) {
  const { headerHeight, tabBarHeight, scrollableRefs } = useCollapsibleContext();

  const scrollRef = useAnimatedRef<Animated.ScrollView>();

  React.useEffect(() => {
    scrollableRefs.current.set(tabIndex, scrollRef);
    return () => {
      scrollableRefs.current.delete(tabIndex);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabIndex]);

  const scrollHandler = useCollapsibleScrollHandler(tabIndex);

  const topPadding = headerHeight + tabBarHeight;

  /**
   * Custom scroll component: a plain function component (not forwardRef) because
   * FlashList's renderScrollComponent expects ComponentType<ScrollViewProps>.
   *
   * The scrollRef is captured via closure so ForwardRef is not needed.
   */
  const AnimatedScrollComponent = React.useMemo(
    () =>
      function CollapsibleAnimatedScroll(props: React.ComponentProps<typeof ScrollView>) {
        return (
          <Animated.ScrollView
            {...props}
            ref={(node) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (scrollRef as any).current = node;
              const propsRef = (props as { ref?: React.Ref<unknown> }).ref;
              if (typeof propsRef === 'function') propsRef(node);
            }}
            onScroll={scrollHandler}
            scrollEventThrottle={16}
          />
        );
      },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <FlashList<T>
      {...rest}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      renderScrollComponent={AnimatedScrollComponent as any}
      contentContainerStyle={{
        paddingTop: topPadding,
        paddingBottom: contentBottomPadding,
      }}
    />
  );
}
