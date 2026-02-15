import type React from 'react';
import { Text, View, type ViewStyle } from 'react-native';

interface SharedCardProps {
  title: string;
  description: string;
  emoji?: string;
}

export const SharedCard: React.FC<SharedCardProps> = ({
  title,
  description,
  emoji = '📦',
}) => {
  const cardStyle: ViewStyle = {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  };

  return (
    <View style={cardStyle}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          marginBottom: 8,
        }}
      >
        <Text style={{ fontSize: 24 }}>{emoji}</Text>
        <Text style={{ fontSize: 18, fontWeight: '700', color: '#111827' }}>
          {title}
        </Text>
      </View>
      <Text style={{ fontSize: 14, color: '#6b7280', lineHeight: 20 }}>
        {description}
      </Text>
    </View>
  );
};
