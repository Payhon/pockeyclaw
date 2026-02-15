/* eslint-env node */
/* global __dirname */
/*
 * Env file to load and validate env variables
 * Be cautious; this file should not be imported into your source folder.
 * We split the env variables into two parts:
 * 1. Client variables: These variables are used in the client-side code (src folder).
 * 2. Build-time variables: These variables are used in the build process (app.config.ts file).
 * Import this file into the `app.config.ts` file to use environment variables during the build process. The client variables can then be passed to the client-side using the extra field in the `app.config.ts` file.
 * To access the client environment variables in your `src` folder, you can import them from `@env`. For example: `import Env from '@env'`.
 */
/**
 * 1st part: Import packages and Load your env variables
 * we use dotenv to load the correct variables from the .env file based on the APP_ENV variable (default is local)
 * APP_ENV is passed as an inline variable while executing the command, for example: APP_ENV=staging pnpm build:android
 */
const z = require('zod');

const packageJSON = require('./package.json');
const path = require('path');

// In CommonJS, __dirname is available by default
const APP_ENV = process.env.APP_ENV ?? 'local';
const envPath = path.resolve(__dirname, `.env.${APP_ENV}`);

require('dotenv').config({
  path: envPath,
});

/**
 * 2nd part: Define some static variables for the app
 * Such as: bundle id, package name, app name.
 *
 * You can add them to the .env file but we think it's better to keep them here as as we use prefix to generate this values based on the APP_ENV
 * for example: if the APP_ENV is staging, the bundle id will be com...staging
 */

// TODO: Replace these values with your own

const BUNDLE_ID = 'com.vibefastsupabaseclean'; // ios bundle id
const PACKAGE = 'com.vibefastsupabaseclean'; // android package name
const NAME = 'VF Supabase Clean'; // app name
const EXPO_ACCOUNT_OWNER = 'replace_me';
const EAS_PROJECT_ID = ''; // when you create eas build or do npx testflight it'll give an id to you put that here
const SCHEME = 'vibefastsupabase'; // app scheme

const APP_STORE_URL = 'replace_me';
const GOOGLE_PLAY_URL = 'replace_me';
const SUPPORT_EMAIL = 'support@vibefast.pro';
const SUPPORT_URL = 'https://vibefast.pro/support';
const PRIVACY_POLICY_URL = 'https://vibefast.pro/privacy';
const TERMS_OF_SERVICE_URL = 'https://vibefast.pro/terms';
const WEBSITE_URL = 'https://vibefast.pro';

// --- @vibefast:env:constants:start ---
// --- @vibefast:env:constants:end ---

/**
 * We declare a function withEnvSuffix that will add a suffix to the variable name based on the APP_ENV
 * Add a suffix to variable env based on APP_ENV
 * @param {string} name
 * @returns  {string}
 */

const withEnvSuffix = (name) => {
  return APP_ENV === 'production' ? name : `${name}.${APP_ENV}`;
};

/**
 * 2nd part: Define your env variables schema
 * we use zod to define our env variables schema
 *
 * we split the env variables into two parts:
 *    1. client: These variables are used in the client-side code (`src` folder).
 *    2. buildTime: These variables are used in the build process (app.config.ts file). You can think of them as server-side variables.
 *
 * Main rules:
 *    1. If you need your variable on the client-side, you should add it to the client schema; otherwise, you should add it to the buildTime schema.
 *    2. Whenever you want to add a new variable, you should add it to the correct schema based on the previous rule, then you should add it to the corresponding object (_clientEnv or _buildTimeEnv).
 *
 * Note: `z.string()` means that the variable exists and can be an empty string, but not `undefined`.
 * If you want to make the variable required, you should use `z.string().min(1)` instead.
 * Read more about zod here: https://zod.dev/?id=strings
 *
 */

const client = z.object({
  APP_ENV: z.enum(['local', 'staging', 'production']),
  NAME: z.string(),
  SCHEME: z.string(),
  BUNDLE_ID: z.string(),
  PACKAGE: z.string(),
  VERSION: z.string(),

  // Core backend (required for Supabase features)
  SUPABASE_URL: z.string(),
  SUPABASE_PUBLISHABLE_KEY: z.string(),

  // Built-in monetization (optional in clean starter)
  REVENUECAT_API_KEY_APPLE: z.string().optional(),
  REVENUECAT_API_KEY_GOOGLE: z.string().optional(),
  ELEVENLABS_AGENT_ID: z.string().optional(),
  CHAT_LATENCY_TELEMETRY_MODE: z.enum(['off', 'sample', 'debug']).optional(),
  REQUIRE_EMAIL_VERIFICATION: z.string().optional(),

  // --- @vibefast:env:client-schema:start ---
  // --- @vibefast:env:client-schema:end ---

  // App store and support URLs
  APP_STORE_URL: z.string(),
  GOOGLE_PLAY_URL: z.string(),
  SUPPORT_EMAIL: z.string(),
  SUPPORT_URL: z.string(),
  PRIVACY_POLICY_URL: z.string(),
  TERMS_OF_SERVICE_URL: z.string(),
  WEBSITE_URL: z.string(),
});

const buildTime = z.object({
  EXPO_ACCOUNT_OWNER: z.string(),
  EAS_PROJECT_ID: z.string(),
  // --- @vibefast:env:buildtime-schema:start ---
  // --- @vibefast:env:buildtime-schema:end ---
});

/**
 * @type {Record<keyof z.infer<typeof client> , unknown>}
 */
const _clientEnv = {
  APP_ENV,
  NAME,
  SCHEME,
  BUNDLE_ID,
  PACKAGE,
  VERSION: packageJSON.version,

  // Core env vars
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY: process.env.SUPABASE_PUBLISHABLE_KEY,
  REVENUECAT_API_KEY_APPLE: process.env.REVENUECAT_API_KEY_APPLE,
  REVENUECAT_API_KEY_GOOGLE: process.env.REVENUECAT_API_KEY_GOOGLE,
  ELEVENLABS_AGENT_ID: process.env.ELEVENLABS_AGENT_ID,
  CHAT_LATENCY_TELEMETRY_MODE: process.env.CHAT_LATENCY_TELEMETRY_MODE,
  REQUIRE_EMAIL_VERIFICATION: process.env.REQUIRE_EMAIL_VERIFICATION,

  // Feature-specific vars will be added here by CLI
  // --- @vibefast:env:client-env:start ---
  // --- @vibefast:env:client-env:end ---

  // App store and support URLs
  APP_STORE_URL,
  GOOGLE_PLAY_URL,
  SUPPORT_EMAIL,
  SUPPORT_URL,
  PRIVACY_POLICY_URL,
  TERMS_OF_SERVICE_URL,
  WEBSITE_URL,
};

/**
 * @type {Record<keyof z.infer<typeof buildTime> , unknown>}
 */
const _buildTimeEnv = {
  EXPO_ACCOUNT_OWNER,
  EAS_PROJECT_ID,
  // APPLE_TEAM_ID will be added by ios-widget feature
  // --- @vibefast:env:buildtime-env:start ---
  // --- @vibefast:env:buildtime-env:end ---
};

/**
 * 3rd part: Merge and Validate your env variables
 * We use zod to validate our env variables based on the schema we defined above
 * If the validation fails we throw an error and log the error to the console with a detailed message about missed variables
 * If the validation passes we export the merged and parsed env variables to be used in the app.config.ts file as well as a ClientEnv object to be used in the client-side code
 **/
const _env = {
  ..._clientEnv,
  ..._buildTimeEnv,
};

const merged = buildTime.merge(client);
const parsed = merged.safeParse(_env);

if (parsed.success === false) {
  console.error(
    '❌ Invalid environment variables:',
    parsed.error.flatten().fieldErrors,

    `\n❌ Missing variables in .env.${APP_ENV} file, Make sure all required variables are defined in the .env.${APP_ENV} file.`,
    `\n💡 Tip: If you recently updated the .env.${APP_ENV} file and the error still persists, try restarting the server with the -c flag to clear the cache.`,
  );
  throw new Error(
    'Invalid environment variables, Check terminal for more details ',
  );
}

const Env = parsed.data;
const ClientEnv = client.parse(_clientEnv);

module.exports = {
  Env,
  ClientEnv,
  withEnvSuffix,
};
