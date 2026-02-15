/* eslint-env node */

const fs = require('fs');
const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Add workspace packages to watchFolders and resolver
// Merge with Expo's default watchFolders instead of replacing them
// Include projectRoot explicitly (Expo's implicit default) and monorepoRoot for workspace resolution
const watchFolders = new Set([
  ...(config.watchFolders || []),
  projectRoot, // Explicitly include project root (Expo's implicit default)
  monorepoRoot, // Add monorepo root for workspace package resolution
]);
config.watchFolders = Array.from(watchFolders);
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

// Resolve workspace packages
const defaultResolver = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Handle @vibefast/backend workspace package
  if (moduleName.startsWith('@vibefast/backend')) {
    const backendPath = path.resolve(monorepoRoot, 'packages/backend');

    // Handle subpath imports
    if (moduleName !== '@vibefast/backend') {
      const subPath = moduleName.replace('@vibefast/backend', '');
      const normalizedSubPath = subPath.replace(/^\/+/, '');
      const basePath = path.join(backendPath, 'src', normalizedSubPath);

      // Try .ts extension first
      const extensions = ['.ts', '.js'];
      for (const ext of extensions) {
        const filePath = basePath + ext;
        if (fs.existsSync(filePath)) {
          return {
            filePath,
            type: 'sourceFile',
          };
        }
      }

      // Try index file
      const indexPath = path.join(basePath, 'index.ts');
      if (fs.existsSync(indexPath)) {
        return {
          filePath: indexPath,
          type: 'sourceFile',
        };
      }
    }

    // Handle main package import
    return {
      filePath: path.resolve(backendPath, 'src/index.ts'),
      type: 'sourceFile',
    };
  }

  // Default resolution
  return defaultResolver
    ? defaultResolver(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);
};

module.exports = withUniwindConfig(config, {
  cssEntryFile: './global.css',
  polyfills: { rem: 14 },
});
