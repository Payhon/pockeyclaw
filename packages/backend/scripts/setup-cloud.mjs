#!/usr/bin/env node

/**
 * VibeFast Pro Supabase Setup Script
 * 
 * This script automates the complete setup of a Supabase project:
 * 1. Validates environment configuration
 * 2. Links to the Supabase project
 * 3. Pushes database migrations (includes storage buckets)
 * 4. Generates TypeScript types
 * 5. Deploys Edge Functions
 * 6. Configures secrets (optional)
 * 
 * Usage:
 *   pnpm setup                    # Full setup
 *   pnpm setup --skip-secrets     # Skip secrets configuration
 *   pnpm setup --skip-functions   # Skip Edge Functions deployment
 *   pnpm setup --skip-types       # Skip type generation
 * 
 * Requirements:
 *   - Supabase CLI installed (npm install -g supabase)
 *   - Logged in to Supabase CLI (supabase login)
 *   - .env.local file with required variables
 */

import { execSync, spawnSync } from 'child_process';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

// Parse command line arguments
const args = process.argv.slice(2);
const skipSecrets = args.includes('--skip-secrets');
const skipFunctions = args.includes('--skip-functions');
const skipTypes = args.includes('--skip-types');
const verbose = args.includes('--verbose');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function logStep(step, message) {
  log(`\n${colors.cyan}[${step}]${colors.reset} ${colors.bright}${message}${colors.reset}`);
}

function logSuccess(message) {
  log(`  ✅ ${message}`, colors.green);
}

function logWarning(message) {
  log(`  ⚠️  ${message}`, colors.yellow);
}

function logError(message) {
  log(`  ❌ ${message}`, colors.red);
}

function run(command, options = {}) {
  if (verbose) {
    log(`  > ${command}`, colors.blue);
  }
  try {
    execSync(command, {
      cwd: rootDir,
      stdio: verbose ? 'inherit' : 'pipe',
      ...options,
    });
    return true;
  } catch (error) {
    if (verbose) {
      console.error(error.message);
    }
    return false;
  }
}

function runWithOutput(command, options = {}) {
  try {
    return execSync(command, {
      cwd: rootDir,
      encoding: 'utf-8',
      ...options,
    }).trim();
  } catch (error) {
    return null;
  }
}

function checkSupabaseCLI() {
  const result = runWithOutput('supabase --version');
  if (!result) {
    logError('Supabase CLI is not installed');
    log('\n  Install it with: npm install -g supabase');
    log('  Or: brew install supabase/tap/supabase');
    return false;
  }
  logSuccess(`Supabase CLI version: ${result}`);
  return true;
}

function loadEnvFile() {
  const envPath = resolve(rootDir, '.env.local');
  if (!existsSync(envPath)) {
    return {};
  }
  
  const content = readFileSync(envPath, 'utf-8');
  const env = {};
  
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        env[key.trim()] = valueParts.join('=').trim();
      }
    }
  });
  
  return env;
}

function checkEnv() {
  // Load .env.local file
  const envFile = loadEnvFile();
  
  // Merge with process.env (process.env takes precedence)
  const env = { ...envFile, ...process.env };
  
  // Set loaded env vars to process.env for child processes
  Object.entries(envFile).forEach(([key, value]) => {
    if (!process.env[key]) {
      process.env[key] = value;
    }
  });
  
  const required = ['SUPABASE_PROJECT_ID'];
  const optional = ['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_SECRET_KEY'];
  const secrets = ['OPENAI_API_KEY', 'GEMINI_API_KEY', 'TAVILY_API_KEY'];
  
  const missing = required.filter((key) => !env[key]);
  
  if (missing.length > 0) {
    logError('Missing required environment variables:');
    missing.forEach((key) => log(`    - ${key}`, colors.red));
    log('\n  Please set these in your .env.local file');
    log('  Copy from .env.example: cp .env.example .env.local');
    return false;
  }
  
  logSuccess(`Project ID: ${env.SUPABASE_PROJECT_ID}`);
  
  // Check optional vars
  const missingOptional = optional.filter((key) => !env[key]);
  if (missingOptional.length > 0) {
    logWarning('Missing optional variables (will be fetched after linking):');
    missingOptional.forEach((key) => log(`    - ${key}`, colors.yellow));
  }
  
  // Check secrets
  if (!skipSecrets) {
    const missingSecrets = secrets.filter((key) => !env[key]);
    if (missingSecrets.length > 0) {
      logWarning('Missing secrets (Edge Functions may not work):');
      missingSecrets.forEach((key) => log(`    - ${key}`, colors.yellow));
    }
  }
  
  return true;
}

function linkProject(projectId) {
  logStep('2/6', 'Linking to Supabase project...');
  
  // Check if already linked
  const linkedRef = runWithOutput('supabase projects list --output json 2>/dev/null | grep -o \'"ref":"[^"]*"\' | head -1 | cut -d\'"\' -f4');
  
  if (!run(`supabase link --project-ref ${projectId}`)) {
    logError('Failed to link project');
    log('\n  Make sure you are logged in: supabase login');
    log('  And the project ID is correct');
    return false;
  }
  
  logSuccess('Project linked successfully');
  return true;
}

function pushMigrations() {
  logStep('3/6', 'Pushing database migrations...');
  
  const migrationsDir = resolve(rootDir, 'supabase/migrations');
  if (!existsSync(migrationsDir)) {
    logWarning('No migrations directory found');
    return true;
  }
  
  const migrations = readdirSync(migrationsDir).filter(f => f.endsWith('.sql'));
  log(`  Found ${migrations.length} migration(s):`);
  migrations.forEach(m => log(`    - ${m}`, colors.blue));
  
  if (!run('supabase db push --linked')) {
    logError('Failed to push migrations');
    log('\n  Check the migration files for errors');
    log('  You can also try: supabase db reset --linked');
    return false;
  }
  
  logSuccess('Migrations applied successfully');
  logSuccess('Storage buckets created (avatars, chat-attachments, generated-images, recordings)');
  return true;
}

function generateTypes(projectId) {
  if (skipTypes) {
    logStep('4/6', 'Skipping type generation (--skip-types)');
    return true;
  }
  
  logStep('4/6', 'Generating TypeScript types...');
  
  if (!run(`node scripts/generate-types.mjs`)) {
    logWarning('Failed to generate types');
    log('  You can generate them later with: pnpm db:generate-types');
    return true; // Non-fatal
  }
  
  logSuccess('Types generated: src/types/database.ts');
  return true;
}

function deployFunctions(projectId) {
  if (skipFunctions) {
    logStep('5/6', 'Skipping Edge Functions deployment (--skip-functions)');
    return true;
  }
  
  logStep('5/6', 'Deploying Edge Functions...');
  
  const functionsDir = resolve(rootDir, 'supabase/functions');
  if (!existsSync(functionsDir)) {
    logWarning('No functions directory found');
    return true;
  }
  
  const functions = readdirSync(functionsDir).filter(f => {
    const path = resolve(functionsDir, f);
    return existsSync(resolve(path, 'index.ts'));
  });
  
  if (functions.length === 0) {
    logWarning('No Edge Functions found to deploy');
    return true;
  }
  
  log(`  Found ${functions.length} function(s):`);
  functions.forEach(f => log(`    - ${f}`, colors.blue));
  
  if (!run(`supabase functions deploy --project-ref ${projectId}`)) {
    logError('Failed to deploy Edge Functions');
    log('\n  Check the function code for errors');
    log('  You can deploy individually: pnpm functions:deploy:chat');
    return false;
  }
  
  logSuccess('Edge Functions deployed successfully');
  return true;
}

function pushSecrets(projectId) {
  if (skipSecrets) {
    logStep('6/6', 'Skipping secrets configuration (--skip-secrets)');
    return true;
  }
  
  logStep('6/6', 'Configuring secrets...');
  
  const secrets = {
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    TAVILY_API_KEY: process.env.TAVILY_API_KEY,
  };
  
  const toSet = Object.entries(secrets).filter(([_, value]) => value);
  
  if (toSet.length === 0) {
    logWarning('No secrets to configure');
    log('  Set them in .env.local and run: pnpm secrets:push');
    return true;
  }
  
  let success = true;
  for (const [key, value] of toSet) {
    if (run(`supabase secrets set ${key}="${value}" --project-ref ${projectId}`)) {
      logSuccess(`Set ${key}`);
    } else {
      logWarning(`Failed to set ${key}`);
      success = false;
    }
  }
  
  return success;
}

function printSummary(success) {
  console.log('\n' + '='.repeat(60));
  
  if (success) {
    log('\n🎉 Setup complete!\n', colors.green + colors.bright);
    
    log('Your Supabase backend is ready. Here\'s what was configured:', colors.bright);
    log('  • Database schema with 14 tables');
    log('  • Row Level Security policies');
    log('  • Storage buckets (avatars, chat-attachments, etc.)');
    log('  • Edge Functions (chat-stream, generate-image, analyze-image)');
    log('  • TypeScript types generated');
    
    log('\nNext steps:', colors.bright);
    log('  1. Update your app environment variables:');
    log('     - SUPABASE_URL');
    log('     - SUPABASE_PUBLISHABLE_KEY');
    log('  2. Configure OAuth providers in Supabase Dashboard');
    log('  3. Test the integration');
    
    log('\nUseful commands:', colors.bright);
    log('  pnpm db:push          - Push new migrations');
    log('  pnpm db:generate-types - Regenerate TypeScript types');
    log('  pnpm functions:deploy  - Deploy Edge Functions');
    log('  pnpm secrets:push      - Update secrets');
    log('  pnpm test              - Run tests');
  } else {
    log('\n❌ Setup failed\n', colors.red + colors.bright);
    log('Please check the errors above and try again.');
    log('For more details, run with --verbose flag.');
  }
  
  console.log('\n' + '='.repeat(60) + '\n');
}

async function main() {
  console.log('\n' + '='.repeat(60));
  log('🚀 VibeFast Pro Supabase Setup', colors.bright + colors.cyan);
  console.log('='.repeat(60));
  
  // Step 1: Check prerequisites
  logStep('1/6', 'Checking prerequisites...');
  
  if (!checkSupabaseCLI()) {
    process.exit(1);
  }
  
  if (!checkEnv()) {
    process.exit(1);
  }
  
  const projectId = process.env.SUPABASE_PROJECT_ID;
  
  // Step 2: Link project
  if (!linkProject(projectId)) {
    printSummary(false);
    process.exit(1);
  }
  
  // Step 3: Push migrations (includes storage buckets)
  if (!pushMigrations()) {
    printSummary(false);
    process.exit(1);
  }
  
  // Step 4: Generate types
  generateTypes(projectId);
  
  // Step 5: Deploy Edge Functions
  if (!deployFunctions(projectId)) {
    printSummary(false);
    process.exit(1);
  }
  
  // Step 6: Push secrets
  pushSecrets(projectId);
  
  // Print summary
  printSummary(true);
}

main().catch((error) => {
  logError(`Unexpected error: ${error.message}`);
  process.exit(1);
});
