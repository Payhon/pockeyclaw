import type React from 'react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { View } from 'react-native';

import { ArrowRight } from '@/components/ui/icons';

import { Pressable } from './core/pressable';
import { Text } from './core/text';

type AccordionValue = string | string[];

type AccordionContextType = {
  type: 'single' | 'multiple';
  collapsible?: boolean;
  value: AccordionValue;
  onValueChange: (value: AccordionValue) => void;
};

const AccordionContext = createContext<AccordionContextType | null>(null);

export type AccordionProps = {
  type: 'single' | 'multiple';
  collapsible?: boolean;
  defaultValue?: AccordionValue;
  value?: AccordionValue;
  onValueChange?: (value: AccordionValue) => void;
  children: React.ReactNode;
};

export function Accordion({
  type,
  collapsible = false,
  defaultValue,
  value: controlled,
  onValueChange,
  children,
}: AccordionProps) {
  const [internal, setInternal] = useState<AccordionValue>(
    defaultValue ?? (type === 'multiple' ? [] : ''),
  );

  const value = controlled ?? internal;

  const handleChange = useCallback(
    (next: AccordionValue) => {
      if (controlled === undefined) setInternal(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange],
  );

  const ctx = useMemo<AccordionContextType>(
    () => ({ type, collapsible, value, onValueChange: handleChange }),
    [type, collapsible, value, handleChange],
  );

  return (
    <AccordionContext.Provider value={ctx}>
      {children}
    </AccordionContext.Provider>
  );
}

type ItemCtx = { value: string; isOpen: boolean; toggle: () => void };
const AccordionItemContext = createContext<ItemCtx | null>(null);

export type AccordionItemProps = { value: string; children: React.ReactNode };
export function AccordionItem({ value, children }: AccordionItemProps) {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error('AccordionItem must be used within Accordion');

  const isOpen = Array.isArray(ctx.value)
    ? ctx.value.includes(value)
    : ctx.value === value;

  const toggle = () => {
    if (ctx.type === 'single') {
      const next = isOpen && ctx.collapsible ? '' : value;
      ctx.onValueChange(next);
    } else {
      const current = Array.isArray(ctx.value) ? ctx.value : [];
      const next = isOpen
        ? current.filter((v) => v !== value)
        : [...current, value];
      ctx.onValueChange(next);
    }
  };

  return (
    <AccordionItemContext.Provider value={{ value, isOpen, toggle }}>
      <View className="w-full py-2">{children}</View>
    </AccordionItemContext.Provider>
  );
}

export type AccordionTriggerProps = { children: React.ReactNode };
export function AccordionTrigger({ children }: AccordionTriggerProps) {
  const ctx = useContext(AccordionItemContext);
  if (!ctx)
    throw new Error('AccordionTrigger must be used within AccordionItem');

  return (
    <Pressable
      onPress={ctx.toggle}
      className="flex-row items-center justify-between py-2"
      accessibilityRole="button"
      accessibilityLabel={typeof children === 'string' ? children : undefined}
    >
      <Text className="text-base font-semibold">{children}</Text>
      <View style={{ transform: [{ rotate: ctx.isOpen ? '90deg' : '0deg' }] }}>
        <ArrowRight />
      </View>
    </Pressable>
  );
}

export type AccordionContentProps = {
  children: React.ReactNode;
  className?: string;
};
export function AccordionContent({
  children,
  className,
}: AccordionContentProps) {
  const ctx = useContext(AccordionItemContext);
  if (!ctx)
    throw new Error('AccordionContent must be used within AccordionItem');
  if (!ctx.isOpen) return null;
  return <View className={`pb-4 pl-0 ${className ?? ''}`}>{children}</View>;
}

export default Accordion;
