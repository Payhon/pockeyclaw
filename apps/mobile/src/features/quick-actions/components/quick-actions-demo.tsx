/**
 * Quick Actions Demo Component
 * Demonstrates quick actions functionality and management
 */

import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import { Button, Text } from '@/components/ui';
import type { QuickAction } from '@/core/quick-actions';

import { useCurrentQuickAction } from '../hooks/use-quick-actions';
import { quickActionsManager } from '../utils/quick-actions-manager';

export function QuickActionsDemo() {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [maxCount, setMaxCount] = useState<number | null>(null);
  const [currentActions, setCurrentActions] = useState<QuickAction[]>([]);
  const currentQuickAction = useCurrentQuickAction();

  useEffect(() => {
    const checkSupport = async () => {
      const supported = await quickActionsManager.isSupported();
      setIsSupported(supported);
      setMaxCount(quickActionsManager.getMaxCount());
      setCurrentActions(quickActionsManager.getCurrentActions());
    };

    checkSupport();
  }, []);

  const handleSetDefaultActions = async () => {
    try {
      await quickActionsManager.resetToDefaults();
      setCurrentActions(quickActionsManager.getCurrentActions());
      Alert.alert('Success', 'Default quick actions set!');
    } catch {
      Alert.alert('Error', 'Failed to set default actions');
    }
  };

  const handleSetFeatureActions = async () => {
    try {
      await quickActionsManager.setFeatureActions();
      setCurrentActions(quickActionsManager.getCurrentActions());
      Alert.alert('Success', 'Feature quick actions set!');
    } catch {
      Alert.alert('Error', 'Failed to set feature actions');
    }
  };

  const handleAddCustomAction = async () => {
    try {
      const customAction: QuickAction = {
        id: 'custom-action',
        title: 'Custom Action',
        subtitle: 'This is a custom action',
        icon: 'symbol:star.fill',
        params: {
          href: '/(protected)/(tabs)/settings',
        },
      };

      await quickActionsManager.addAction(customAction);
      setCurrentActions(quickActionsManager.getCurrentActions());
      Alert.alert('Success', 'Custom action added!');
    } catch {
      Alert.alert('Error', 'Failed to add custom action');
    }
  };

  if (isSupported === null) {
    return (
      <View className="p-4">
        <Text>Checking quick actions support...</Text>
      </View>
    );
  }

  if (!isSupported) {
    return (
      <View className="p-4">
        <Text className="text-red-500">
          Quick actions are not supported on this device
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-y-4 p-4">
      <Text className="text-xl font-bold">Quick Actions Demo</Text>

      <View className="gap-y-2">
        <Text className="font-semibold">Device Info:</Text>
        <Text>• Supported: {isSupported ? 'Yes' : 'No'}</Text>
        <Text>• Max Count: {maxCount ?? 'Unlimited'}</Text>
        <Text>• Current Actions: {currentActions.length}</Text>
      </View>

      {currentQuickAction && (
        <View className="rounded-lg bg-blue-50 p-3">
          <Text className="font-semibold text-blue-800">
            Last Quick Action:
          </Text>
          <Text className="text-blue-600">{currentQuickAction.title}</Text>
          {currentQuickAction.subtitle && (
            <Text className="text-sm text-blue-500">
              {currentQuickAction.subtitle}
            </Text>
          )}
        </View>
      )}

      <View className="gap-y-3">
        <Button label="Set Default Actions" onPress={handleSetDefaultActions} />
        <Button label="Set Feature Actions" onPress={handleSetFeatureActions} />
        <Button label="Add Custom Action" onPress={handleAddCustomAction} />
      </View>

      <View className="gap-y-2">
        <Text className="font-semibold">Current Actions:</Text>
        {currentActions.map((action, index) => (
          <View key={action.id} className="rounded bg-neutral-50 p-2">
            <Text className="font-medium">
              {index + 1}. {action.title}
            </Text>
            {action.subtitle && (
              <Text className="text-sm text-neutral-600">
                {action.subtitle}
              </Text>
            )}
            <Text className="text-xs text-neutral-500">ID: {action.id}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
