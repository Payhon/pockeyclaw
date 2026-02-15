import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const Nutrition = ({ color = '#000', ...props }: SvgProps) => (
  <Svg width={24} height={24} fill="none" viewBox="0 0 24 24" {...props}>
    <Path
      d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Z M7 12h10 M12 7v10 M16.5 7.5a4 4 0 0 1 0 9 M7.5 7.5a4 4 0 0 0 0 9"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
