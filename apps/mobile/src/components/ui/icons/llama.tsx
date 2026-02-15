import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const LlamaIcon = ({ ...props }: SvgProps) => (
  <Svg
    width={16}
    height={16}
    viewBox="0 0 2000 1700"
    {...props}
    className="fill-black dark:fill-white"
  >
    <Path d="M1008.73 0 827.29 251.03 54.43 251.03 235.74 0 1008.73 0 M1937.79 1449.1 1756.47 1700 986.3 1700 1167.48 1449.1 1937.79 1449.1 M2000 0 771.98 1700 0 1700 1228.02 0 2000 0" />
  </Svg>
);
