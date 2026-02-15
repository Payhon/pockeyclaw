import * as React from 'react';
import { StyleSheet } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

// Inline isRTL to avoid circular dependency
const isRTL = () => false; // You can implement proper RTL detection here if needed

export const ArrowRight = ({ color = '#CCC', style, ...props }: SvgProps) => (
  <Svg
    width={7}
    height={14}
    viewBox="0 0 7 14"
    fill="none"
    {...props}
    style={StyleSheet.flatten([
      style,
      { transform: [{ scaleX: isRTL ? -1 : 1 }] },
    ])}
  >
    <Path
      d="M6.128 13.101a.874.874 0 0 1-.621-.253L.255 7.595a.875.875 0 0 1 0-1.234L5.507 1.11A.875.875 0 0 1 6.74 2.343l-4.63 4.63 4.63 4.632a.876.876 0 0 1-.612 1.496Z"
      fill={color}
    />
  </Svg>
);
