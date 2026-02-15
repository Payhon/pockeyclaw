import type React from 'react';
import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Dimensions, Modal, View } from 'react-native';

import { Pressable } from './core/pressable';

type Anchor = { x: number; y: number; width: number; height: number };
type TriggerEntry = { rect: Anchor; openExternal: () => void };

const getGlobalRegistry = () => {
  const globalObj = global as any;
  if (!globalObj.__POPOVER_TRIGGER_REG__) {
    globalObj.__POPOVER_TRIGGER_REG__ = new Map<number, TriggerEntry>();
    globalObj.__POPOVER_TRIGGER_ID__ = 1;
  }
  return {
    REG: globalObj.__POPOVER_TRIGGER_REG__ as Map<number, TriggerEntry>,
    nextId: () => {
      const id = globalObj.__POPOVER_TRIGGER_ID__;
      globalObj.__POPOVER_TRIGGER_ID__ += 1;
      return id;
    },
  };
};

const setRef = <T,>(ref: React.Ref<T> | undefined, value: T | null) => {
  if (!ref) return;
  if (typeof ref === 'function') {
    ref(value);
    return;
  }
  try {
    (ref as React.MutableRefObject<T | null>).current = value;
  } catch {
    // Some refs might be read-only (e.g. from memoized components)
  }
};

const composeEventHandlers = <E,>(
  original?: ((event: E) => void) | undefined,
  next?: (event: E) => void,
) => {
  return (event: E) => {
    original?.(event);
    next?.(event);
  };
};
type Ctx = {
  open: boolean;
  setOpen: (v: boolean) => void;
  anchor: Anchor;
  setAnchor: (a: Anchor) => void;
  activeTriggerId: number | null;
  setActiveTriggerId: React.Dispatch<React.SetStateAction<number | null>>;
};
const PopoverCtx = createContext<Ctx | null>(null);

export type PopoverProps = { children: React.ReactNode };
export function Popover({ children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<Anchor>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const [activeTriggerId, setActiveTriggerId] = useState<number | null>(null);
  return (
    <PopoverCtx.Provider
      value={{
        open,
        setOpen,
        anchor,
        setAnchor,
        activeTriggerId,
        setActiveTriggerId,
      }}
    >
      {children}
    </PopoverCtx.Provider>
  );
}

export type PopoverTriggerProps = {
  children: React.ReactNode;
  asChild?: boolean;
};
export function PopoverTrigger({ children, asChild }: PopoverTriggerProps) {
  const ctx = useContext(PopoverCtx);
  if (!ctx) throw new Error('PopoverTrigger must be used within Popover');
  const triggerRef = useRef<View>(null);

  const { REG, nextId } = getGlobalRegistry();
  const idRef = useRef<number>(nextId());

  // Ensure this trigger id is known to its Popover context
  const { open, setOpen, setAnchor, activeTriggerId, setActiveTriggerId } = ctx;

  useEffect(() => {
    const currentId = idRef.current;
    setActiveTriggerId(currentId);
    return () => {
      setActiveTriggerId((prev) => (prev === currentId ? null : prev));
    };
  }, [setActiveTriggerId]);

  const measureAndSetAnchor = useCallback(
    (cb?: () => void) => {
      const node = triggerRef.current as any;
      if (node && node.measureInWindow) {
        node.measureInWindow(
          (x: number, y: number, width: number, height: number) => {
            const rect = { x, y, width, height } as Anchor;
            setAnchor(rect);
            // update registry with latest rect
            const entry = REG.get(idRef.current);
            if (entry) entry.rect = rect;
            cb?.();
          },
        );
      } else {
        cb?.();
      }
    },
    [REG, setAnchor],
  );

  // Register in global registry for external open (used when tapping another trigger while a popover is open)
  useEffect(() => {
    const openExternal = () => {
      measureAndSetAnchor(() => setOpen(true));
    };
    const currentId = idRef.current;
    REG.set(currentId, {
      rect: { x: 0, y: 0, width: 0, height: 0 },
      openExternal,
    });
    return () => {
      REG.delete(currentId);
    };
  }, [REG, measureAndSetAnchor, setOpen]);

  const onPress = () => {
    // Toggle if pressing the same trigger; otherwise open this one
    measureAndSetAnchor(() => {
      if (open && activeTriggerId === idRef.current) {
        setOpen(false);
      } else {
        setOpen(true);
      }
    });
  };

  const onLayout = () => {
    // keep registry rect fresh for hit-testing under overlay
    measureAndSetAnchor();
  };
  if (asChild && isValidElement(children)) {
    type ChildProps = {
      onPress?: (event: any) => void;
      onLayout?: (event: any) => void;
      accessibilityRole?: string;
      ref?: React.Ref<View>;
    };
    const child = children as React.ReactElement<ChildProps>;
    const childRef =
      (child as typeof child & { ref?: React.Ref<View> }).ref || undefined;
    return cloneElement(child as any, {
      ref: (node: View | null) => {
        triggerRef.current = node;
        setRef(childRef, node);
      },
      onPress: composeEventHandlers(child.props?.onPress, () => onPress()),
      onLayout: composeEventHandlers(child.props?.onLayout, () => onLayout()),
      accessibilityRole: child.props?.accessibilityRole ?? 'button',
    });
  }
  return (
    <Pressable
      ref={triggerRef as any}
      onPress={onPress}
      onLayout={onLayout}
      accessibilityRole="button"
    >
      {children}
    </Pressable>
  );
}

export type PopoverContentProps = {
  children: React.ReactNode;
  className?: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
};
export function PopoverContent({
  children,
  className = '',
}: PopoverContentProps) {
  const ctx = useContext(PopoverCtx);
  if (!ctx) throw new Error('PopoverContent must be used within Popover');
  const switchedRef = useRef(false);
  const { open, anchor, setOpen, activeTriggerId } = ctx;
  if (!open) return null;
  const { width: screenW } = Dimensions.get('window');
  const left = Math.min(Math.max(8, anchor.x), screenW - 240); // clamp simple width
  const top = anchor.y + anchor.height + 8;
  const { REG } = getGlobalRegistry();

  const trySwitchToTriggerAt = (x: number, y: number) => {
    let targetId: number | null = null;
    for (const [id, entry] of REG.entries()) {
      const r = entry.rect;
      const within =
        x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height;
      if (within) {
        targetId = id;
        break;
      }
    }
    if (targetId && targetId !== activeTriggerId) {
      const entry = REG.get(targetId);
      if (entry) {
        // Close current, then open target on next tick so the Modal unmounts first
        setOpen(false);
        setTimeout(() => entry.openExternal(), 0);
        return true;
      }
    }
    return false;
  };

  const attemptSwitch = (event: any) => {
    const { pageX, pageY } = event?.nativeEvent || {};
    if (typeof pageX === 'number' && typeof pageY === 'number') {
      const switched = trySwitchToTriggerAt(pageX, pageY);
      switchedRef.current = switched;
      return switched;
    }
    switchedRef.current = false;
    return false;
  };

  const handleBackdropPress = (event: any) => {
    if (switchedRef.current) {
      switchedRef.current = false;
      return;
    }
    if (attemptSwitch(event)) return;
    setOpen(false);
  };

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={() => setOpen(false)}
    >
      <Pressable
        onPressIn={attemptSwitch}
        onPress={handleBackdropPress}
        accessibilityLabel="Close popover"
        style={{ flex: 1 }}
        testID="popover-backdrop"
      >
        <View style={{ flex: 1 }}>
          <View
            style={{ position: 'absolute', top, left }}
            className={`z-10 rounded-xl border border-neutral-200 bg-white p-3 shadow dark:border-neutral-700 dark:bg-neutral-900 ${className}`}
          >
            {children}
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

export type PopoverCloseProps = {
  children: React.ReactNode;
  asChild?: boolean;
};
export function PopoverClose({ children, asChild }: PopoverCloseProps) {
  const ctx = useContext(PopoverCtx);
  if (!ctx) throw new Error('PopoverClose must be used within Popover');
  const { setOpen } = ctx;
  const close = () => setOpen(false);
  if (asChild && isValidElement(children)) {
    return cloneElement(children as any, {
      onPress: (...args: any[]) => {
        (children as any).props?.onPress?.(...args);
        close();
      },
    });
  }
  return (
    <Pressable onPress={close} accessibilityRole="button">
      {children}
    </Pressable>
  );
}

export default Popover;
