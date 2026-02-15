import React from 'react';
import { Modal, Pressable, View } from 'react-native';

import { useThemeConfig } from '@/lib/use-theme-config';

import { Text } from './core/text';

export type SheetProps = {
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  children: React.ReactNode;
};

const SheetCtx = React.createContext<{
  open: boolean;
  setOpen: (v: boolean) => void;
} | null>(null);

export function Sheet({ open: o, onOpenChange, children }: SheetProps) {
  const [open, setOpen] = React.useState(!!o);
  React.useEffect(() => {
    if (o !== undefined) setOpen(!!o);
  }, [o]);
  const set = (v: boolean) => {
    setOpen(v);
    onOpenChange?.(v);
  };
  return (
    <SheetCtx.Provider value={{ open, setOpen: set }}>
      {children}
    </SheetCtx.Provider>
  );
}

export function SheetTrigger({ children }: { children: React.ReactNode }) {
  const ctx = React.useContext(SheetCtx)!;
  return (
    <Pressable onPress={() => ctx.setOpen(true)} accessibilityRole="button">
      {children}
    </Pressable>
  );
}

export function SheetContent({ children }: { children: React.ReactNode }) {
  const ctx = React.useContext(SheetCtx)!;
  const theme = useThemeConfig();
  if (!ctx.open) return null;
  return (
    <Modal
      transparent
      visible
      animationType="slide"
      onRequestClose={() => ctx.setOpen(false)}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.25)',
          }}
          onPress={() => ctx.setOpen(false)}
        />
        <View
          style={{
            backgroundColor: theme.colors.card,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            padding: 16,
            maxHeight: '80%',
          }}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function SheetHeader({ children }: { children: React.ReactNode }) {
  return <View style={{ marginBottom: 12 }}>{children}</View>;
}
export function SheetTitle({ children }: { children: React.ReactNode }) {
  return <Text className="text-lg font-semibold">{children}</Text>;
}
export function SheetDescription({ children }: { children: React.ReactNode }) {
  return <Text className="opacity-70">{children}</Text>;
}

export default Sheet;
