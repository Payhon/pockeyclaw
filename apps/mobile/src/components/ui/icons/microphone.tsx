import * as React from 'react';
import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const Microphone = ({ color = '#000', ...props }: SvgProps) => (
  <Svg width={24} height={24} fill="none" viewBox="0 0 24 24" {...props}>
    <Path
      d="M12 1C10.3431 1 9 2.34315 9 4V12C9 13.6569 10.3431 15 12 15C13.6569 15 15 13.6569 15 12V4C15 2.34315 13.6569 1 12 1Z"
      fill={color}
    />
    <Path
      d="M5 10C5.55228 10 6 10.4477 6 11V12C6 15.3137 8.68629 18 12 18C15.3137 18 18 15.3137 18 12V11C18 10.4477 18.4477 10 19 10C19.5523 10 20 10.4477 20 11V12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12V11C4 10.4477 4.44772 10 5 10Z"
      fill={color}
    />
    <Path
      d="M12 23C12.5523 23 13 22.5523 13 22V20C13 19.4477 12.5523 19 12 19C11.4477 19 11 19.4477 11 20V22C11 22.5523 11.4477 23 12 23Z"
      fill={color}
    />
  </Svg>
);
