import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DeviceCard } from '@/components/device-card';
import { useSmartHome } from '@/hooks/use-smart-home';
import { Palette } from '@/theme';

export default function DashboardScreen() {
  const { devices, connected, loading, error, toggleDevice } = useSmartHome();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.brandIcon}>
            <MaterialCommunityIcons name="home" size={22} color={Palette.text} />
          </View>
          <View>
            <Text style={styles.title}>Smart Home</Text>
            <Text style={styles.subtitle}>
              {devices.length}{' '}
              {devices.length === 1 ? 'urządzenie' : 'urządzeń'}
            </Text>
          </View>
        </View>

        <View style={styles.statusPill}>
          <View
            style={[
              styles.dot,
              { backgroundColor: connected ? Palette.online : Palette.offline },
            ]}
          />
          <Text
            style={[
              styles.statusText,
              { color: connected ? Palette.online : Palette.offline },
            ]}>
            {connected ? 'Online' : 'Offline'}
          </Text>
        </View>
      </View>

      {loading && devices.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={Palette.info} size="large" />
          <Text style={styles.muted}>Ładowanie urządzeń…</Text>
        </View>
      ) : error && devices.length === 0 ? (
        <View style={styles.center}>
          <MaterialCommunityIcons
            name="wifi-off"
            size={40}
            color={Palette.offline}
          />
          <Text style={styles.errorTitle}>Brak połączenia z serwerem</Text>
          <Text style={styles.muted}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={devices}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <DeviceCard device={item} onToggle={toggleDevice} />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={[styles.muted, styles.empty]}>Brak urządzeń.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  title: {
    color: Palette.text,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    color: Palette.textMuted,
    fontSize: 13,
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: Palette.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
  },
  muted: {
    color: Palette.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
  errorTitle: {
    color: Palette.text,
    fontSize: 17,
    fontWeight: '600',
  },
  empty: {
    marginTop: 40,
  },
});
