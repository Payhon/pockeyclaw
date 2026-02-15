import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const GeminiIcon = ({ ...props }: SvgProps) => (
  <Svg
    width={16}
    height={16}
    viewBox="0 0 16 16"
    {...props}
    className="fill-black dark:fill-white"
  >
    <Path d="M16 8.016A8.522 8.522 0 008.016 16h-.032A8.521 8.521 0 000 8.016v-.032A8.521 8.521 0 007.984 0h.032A8.522 8.522 0 0016 7.984v.032z" />
  </Svg>
);
