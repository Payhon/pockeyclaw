import type { SvgProps } from 'react-native-svg';
import Svg, { Path } from 'react-native-svg';

export const Report = ({
  size = 20,
  ...props
}: SvgProps & { size?: number }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <Path
        d="M3 5.5C3 4.11929 4.11929 3 5.5 3H10.3431C10.9056 3 11.4448 3.22386 11.8434 3.62248L12.6569 4.43603C12.8481 4.62725 13.1519 4.62725 13.3431 4.43603L14.1566 3.62248C14.5552 3.22386 15.0944 3 15.6569 3H20.5C21.8807 3 23 4.11929 23 5.5V17.5C23 18.8807 21.8807 20 20.5 20H5.5C4.11929 20 3 18.8807 3 17.5V5.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
};
