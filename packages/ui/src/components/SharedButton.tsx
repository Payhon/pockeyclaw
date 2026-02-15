import type React from 'react';
import { Text, TouchableOpacity, View, type ViewStyle } from 'react-native';

interface SharedButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
}

export const SharedButton: React.FC<SharedButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
}) => {
  const buttonStyle: ViewStyle = {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: variant === 'primary' ? '#3b82f6' : '#6b7280',
  };

  return (
    <TouchableOpacity onPress={onPress} style={buttonStyle}>
      <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: '600' }}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};
