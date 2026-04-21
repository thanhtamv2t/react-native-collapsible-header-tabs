/**
 * DEBUG VERSION — Replaces the library step-by-step to find crash source.
 *
 * Step 1: Just render CollapsibleProvider + plain View (no ScrollView, no PagerView).
 *         If this crashes → context/provider is broken.
 *         If this works → move to Step 2.
 */
import React from 'react';
import { Dimensions, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CollapsibleHeaderTabView, CollapsibleScrollable } from '../../components/collapsible-header-tabs';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const HEADER_HEIGHT = Math.round(SCREEN_HEIGHT * 0.4);

const TABS = [
  { key: 'a', title: 'Tab A' },
  { key: 'b', title: 'Tab B' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar barStyle="light-content" />
      <CollapsibleHeaderTabView
        tabs={TABS}
        snapConfig={{
          snapThreshold: 0.01
        }}
        headerHeight={HEADER_HEIGHT}
        minHeaderHeight={insets.top + 44}
        renderTabBarDecorator={() => (
          <View style={styles.decorator} />
        )}
        renderHeader={() => (
          <View style={styles.header}>
            <Text style={styles.headerText}>Header</Text>
          </View>
        )}
        renderScene={({ tab, index }) => (
          <CollapsibleScrollable tabIndex={index}>
            {Array.from({ length: 20 }, (_, j) => (
              <View key={j} style={styles.row}>
                <Text>{tab.title} · #{j + 1}</Text>
              </View>
            ))}
          </CollapsibleScrollable>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flex: 1,
    backgroundColor: '#1a0a4e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  row: {
    margin: 12,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  decorator: {
    height: 16,
    backgroundColor: 'red',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
});
