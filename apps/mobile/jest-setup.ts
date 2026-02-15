import '@testing-library/react-native/extend-expect';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// react-hook form setup for testing
// @ts-expect-error: Global window setup for testing
global.window = {};
// @ts-expect-error: Global window assignment for testing
global.window = global;
