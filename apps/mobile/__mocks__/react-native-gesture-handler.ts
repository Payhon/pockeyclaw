import * as React from 'react';

export const GestureHandlerRootView = ({
  children,
}: {
  children: React.ReactNode;
}) =>
  React.createElement(React.Fragment, null, children);

export const PanGestureHandler = GestureHandlerRootView;
export const TapGestureHandler = GestureHandlerRootView;

export default {
  GestureHandlerRootView,
  PanGestureHandler,
  TapGestureHandler,
};
