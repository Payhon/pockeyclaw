import React, { createContext, useContext } from 'react';
import { View } from 'react-native';

import { Pressable } from './core/pressable';
import { Text } from './core/text';

type TabsValue = string;

type TabsContextType = {
  value: TabsValue;
  onValueChange: (value: TabsValue) => void;
};

const TabsContext = createContext<TabsContextType | null>(null);
const TabsListContext = createContext<{
  orientation: 'horizontal' | 'vertical';
} | null>(null);

export type TabsProps = {
  value?: TabsValue;
  defaultValue?: TabsValue;
  onValueChange?: (v: TabsValue) => void;
  children: React.ReactNode;
};

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  children,
}: TabsProps) {
  const [internal, setInternal] = React.useState<TabsValue>(defaultValue ?? '');
  const isControlled = typeof value === 'string';
  const current = isControlled ? (value as string) : internal;
  const set = React.useCallback(
    (v: string) => {
      if (!isControlled) setInternal(v);
      onValueChange?.(v);
    },
    [isControlled, onValueChange],
  );
  return (
    <TabsContext.Provider value={{ value: current, onValueChange: set }}>
      {children}
    </TabsContext.Provider>
  );
}

export type TabsListProps = {
  children: React.ReactNode;
  className?: string;
  orientation?: 'horizontal' | 'vertical';
};
export function TabsList({
  children,
  className = '',
  orientation = 'horizontal',
}: TabsListProps) {
  const dir = orientation === 'vertical' ? 'flex-col' : 'flex-row';
  const align = orientation === 'vertical' ? 'items-stretch' : 'items-center';
  return (
    <TabsListContext.Provider value={{ orientation }}>
      <View
        className={`mb-3 ${dir} bg-muted ${align} rounded-xl p-1 ${className}`}
      >
        {children}
      </View>
    </TabsListContext.Provider>
  );
}

export type TabsTriggerProps = {
  value: string;
  children: React.ReactNode;
  disabled?: boolean;
};
export function TabsTrigger({ value, children, disabled }: TabsTriggerProps) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('TabsTrigger must be used within Tabs');
  const list = useContext(TabsListContext);
  const active = ctx.value === value;
  const layoutClass = list?.orientation === 'vertical' ? 'w-full' : 'flex-1';
  return (
    <Pressable
      onPress={() => (disabled ? undefined : ctx.onValueChange(value))}
      className={`${layoutClass} rounded-lg px-4 py-2 ${active ? 'bg-white dark:bg-neutral-900' : ''} ${disabled ? 'opacity-50' : ''}`}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
    >
      <Text
        className={`text-center ${active ? 'font-semibold' : 'text-neutral-500 dark:text-neutral-400'}`}
      >
        {children}
      </Text>
    </Pressable>
  );
}

export type TabsContentProps = {
  value: string;
  children: React.ReactNode;
  className?: string;
};
export function TabsContent({
  value,
  children,
  className = '',
}: TabsContentProps) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('TabsContent must be used within Tabs');
  if (ctx.value !== value) return null;
  return <View className={className}>{children}</View>;
}

export default Tabs;
