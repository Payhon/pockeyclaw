import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Rect } from 'react-native-svg';

export const Square = ({ color = '#000', ...props }: SvgProps) => (
  <Svg width={24} height={24} fill="none" viewBox="0 0 24 24" {...props}>
    <Rect x="3" y="3" width="18" height="18" rx="2" ry="2" fill={color} />
  </Svg>
);
