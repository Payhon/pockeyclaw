const path = require('node:path');

module.exports = (api) => {
  api.cache(true);

  const projectRoot = __dirname;

  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: [projectRoot],
          alias: {
            '@': path.join(projectRoot, 'src'),
            '@env': path.join(projectRoot, 'src/lib/env.js'),
            '@assets': path.join(projectRoot, 'assets'),
          },
          extensions: [
            '.ios.ts',
            '.android.ts',
            '.ts',
            '.ios.tsx',
            '.android.tsx',
            '.tsx',
            '.jsx',
            '.js',
            '.json',
          ],
        },
      ],
      'react-native-worklets/plugin',
    ],
  };
};
