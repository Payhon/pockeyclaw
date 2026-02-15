const path = require('node:path');
const expoPreset = require('jest-expo/jest-preset');

const TS_TRANSFORM_KEY = '\\.[jt]sx?$';
const expoJsTransformer = expoPreset.transform?.[TS_TRANSFORM_KEY];
const expoBabelPath = Array.isArray(expoJsTransformer)
  ? expoJsTransformer[0]
  : 'babel-jest';
const expoBabelOptions = Array.isArray(expoJsTransformer)
  ? expoJsTransformer[1]
  : {};

module.exports = {
  preset: 'jest-expo',
  rootDir: __dirname,
  setupFilesAfterEnv: ['<rootDir>/jest-setup.ts'],
  testMatch: ['**/?(*.)+(spec|test).ts?(x)'],
  testPathIgnorePatterns: ['/node_modules/'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!**/coverage/**',
    '!**/node_modules/**',
    '!**/babel.config.js',
    '!**/jest.setup.js',
    '!**/docs/**',
    '!**/cli/**',
  ],
  moduleFileExtensions: ['js', 'ts', 'tsx'],

  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|@supabase/supabase-js|is-network-error)',
  ],
  coverageReporters: ['json-summary', ['text', { file: 'coverage.txt' }]],
  reporters: [
    'default',
    ['github-actions', { silent: false }],
    'summary',
    [
      'jest-junit',
      {
        outputDirectory: 'coverage',
        outputName: 'jest-junit.xml',
        ancestorSeparator: ' › ',
        uniqueOutputName: 'false',
        suiteNameTemplate: '{filepath}',
        classNameTemplate: '{classname}',
        titleTemplate: '{title}',
      },
    ],
  ],
  coverageDirectory: '<rootDir>/coverage/',
  transform: {
    ...expoPreset.transform,
    [TS_TRANSFORM_KEY]: [
      expoBabelPath,
      {
        ...expoBabelOptions,
        cwd: __dirname,
        configFile: path.join(__dirname, 'babel.config.js'),
      },
    ],
  },
  moduleNameMapper: {
    // Stub out gesture handler and bottom sheet for tests
    '^react-native-gesture-handler$':
      '<rootDir>/__mocks__/react-native-gesture-handler.ts',
    '^@gorhom/bottom-sheet$': '<rootDir>/__mocks__/bottom-sheet.js',
    '^expo-router$': '<rootDir>/__mocks__/expo-router.js',
    '^@env$': '<rootDir>/src/lib/env.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
