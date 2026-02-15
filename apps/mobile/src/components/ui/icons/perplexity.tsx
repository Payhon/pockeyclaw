import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Circle, Path } from 'react-native-svg';

export const PerplexityIcon = ({ ...props }: SvgProps) => (
  <Svg
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    {...props}
    className="stroke-black dark:stroke-white"
    strokeWidth={2}
  >
    <Path
      d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"
      strokeLinecap="round"
    />
    <Path d="m21 2-9.6 9.6" strokeLinecap="round" />
    <Circle cx="7.5" cy="15.5" r="5.5" />
  </Svg>
);
