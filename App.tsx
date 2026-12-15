import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp, type ActiveTab } from './src/context/AppContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { TriageScreen } from './src/screens/TriageScreen';
import { CareLocatorScreen } from './src/screens/CareLocatorScreen';
import { IndoorNavScreen } from './src/screens/IndoorNavScreen';
import { DrishtiScreen } from './src/screens/DrishtiScreen';
import { WorkspaceScreen } from './src/screens/WorkspaceScreen';
import { OnDeviceAILabScreen } from './src/screens/OnDeviceAILabScreen';
import { COLORS } from './src/theme/theme';

function MainShell() {
  const { activeTab, setActiveTab, t } = useApp();

  const tabs: Array<{ id: ActiveTab; label: string; icon: string }> = [
    { id: 'home', label: t('tabHome'), icon: '🏠' },
    { id: 'triage', label: t('tabTriage'), icon: '🎙️' },
    { id: 'care', label: t('tabCare'), icon: '🏥' },
    { id: 'indoor', label: t('tabIndoor'), icon: '🧭' },
    { id: 'drishti', label: t('tabDrishti'), icon: '🗺️' },
    { id: 'workspace', label: t('tabWork'), icon: '🚑' },
    { id: 'ai_lab', label: 'AI', icon: '🧠' },
  ];

  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'triage':
        return <TriageScreen />;
      case 'care':
        return <CareLocatorScreen />;
      case 'indoor':
        return <IndoorNavScreen />;
      case 'drishti':
        return <DrishtiScreen />;
      case 'workspace':
        return <WorkspaceScreen />;
      case 'ai_lab':
        return <OnDeviceAILabScreen />;
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.body}>{renderScreen()}</View>
      <View style={styles.tabBar}>
        {tabs.map((item) => {
          const active = activeTab === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => setActiveTab(item.id)}
              style={[styles.tabItem, active && styles.tabItemActive]}
            >
              <Text style={styles.tabIcon}>{item.icon}</Text>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]} numberOfLines={1}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.slate50 },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.navy900,
    borderTopWidth: 1,
    borderTopColor: COLORS.navy700,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    borderRadius: 10,
  },
  tabItemActive: { backgroundColor: COLORS.navy700 },
  tabIcon: { fontSize: 16 },
  tabLabel: { fontSize: 10, fontWeight: '700', color: COLORS.slate300, marginTop: 2 },
  tabLabelActive: { color: COLORS.teal500 },
});
