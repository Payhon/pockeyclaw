import * as RNSvg from 'react-native-svg';
import { withUniwind } from 'uniwind';

export * from './debug';
export * from './patterns';
export * from './primitives';
export * from './safe-area';

// Wrap SVG component with Uniwind for className support
// Guard: react-native-svg default export may vary; avoid undefined.displayName
const SvgComponent = (RNSvg as any)?.default || (RNSvg as any)?.Svg;
if (SvgComponent) {
  withUniwind(SvgComponent);
}
