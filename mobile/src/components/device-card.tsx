import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import {
  describeState,
  getDeviceVisual,
  isActuator,
  isOn,
  toneColor,
} from '@/device-ui';
import { Palette } from '@/theme';
import type { Device } from '@/types';

interface DeviceCardProps {
  device: Device;
  onToggle: (deviceId: string, currentState: string) => void;
}

function DeviceCardComponent({ device, onToggle }: DeviceCardProps) {
  const visual = getDeviceVisual(device);
  const status = describeState(device);
  const actuator = isActuator(device);
  const on = isOn(device);

  return (
    <View style={styles.card}>
      <View style={[styles.iconWrap, { backgroundColor: visual.color + '22' }]}>
        <MaterialCommunityIcons
          name={visual.icon as keyof typeof MaterialCommunityIcons.glyphMap}
          size={26}
          color={visual.color}
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {device.name}
        </Text>
        <Text style={[styles.status, { color: toneColor(status.tone) }]}>
          {status.label}
        </Text>
      </View>

      {actuator ? (
        <Switch
          value={on}
          onValueChange={() => onToggle(device.id, device.state)}
          trackColor={{ false: '#374151', true: Palette.on }}
          thumbColor={on ? '#FFFFFF' : '#9CA3AF'}
          ios_backgroundColor="#374151"
        />
      ) : (
        <View
          style={[
            styles.badge,
            { backgroundColor: toneColor(status.tone) + '1A' },
          ]}>
          <Text style={[styles.badgeText, { color: toneColor(status.tone) }]}>
            {status.label}
          </Text>
        </View>
      )}
    </View>
  );
}

export const DeviceCard = memo(DeviceCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Palette.cardBorder,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: Palette.text,
    fontSize: 16,
    fontWeight: '600',
  },
  status: {
    fontSize: 13,
    fontWeight: '500',
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: 130,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
});
