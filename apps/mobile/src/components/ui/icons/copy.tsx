import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const Copy = ({ ...props }: SvgProps) => (
  <Svg
    width={16}
    height={16}
    fill="none"
    viewBox="0 0 16 16"
    {...props}
    className="stroke-black dark:stroke-white"
  >
    <Path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M4 4.5H3a1 1 0 0 0-1 1V13a1 1 0 0 0 1 1h7.5a1 1 0 0 0 1-1v-1"
    />
    <Path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M5.5 2a1 1 0 0 1 1-1H13a1 1 0 0 1 1 1v7.5a1 1 0 0 1-1 1H6.5a1 1 0 0 1-1-1V2Z"
    />
  </Svg>
);
