#!/usr/bin/env node

/**
 * Generate TypeScript types from Supabase schema
 * 
 * Usage:
 *   pnpm db:generate-types
 * 
 * Prerequisites:
 *   - SUPABASE_PROJECT_ID environment variable must be set
 *   - Supabase CLI must be installed
 *   - Project must be linked (run `pnpm link` first)
 */

import { execSync } from 'child_process';
import { writeFileSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const typesFile = resolve(rootDir, 'src/types/database.ts');

function main() {
  const projectId = process.env.SUPABASE_PROJECT_ID;
  
  if (!projectId) {
    console.error('Error: SUPABASE_PROJECT_ID environment variable is not set');
    console.error('Please set it in your .env.local file or export it');
    process.exit(1);
  }

  console.log('📝 Generating TypeScript types from Supabase schema...\n');
  
  try {
    // Generate types using Supabase CLI
    const types = execSync(
      `supabase gen types typescript --project-id ${projectId}`,
      { cwd: rootDir, encoding: 'utf-8' }
    );
    
    // Add header comment
    const header = `/**
 * Database types for VibeFast Pro Supabase backend
 * 
 * AUTO-GENERATED FILE - DO NOT EDIT DIRECTLY
 * 
 * Regenerate by running:
 *   pnpm db:generate-types
 * 
 * Generated from Supabase project: ${projectId}
 * Generated at: ${new Date().toISOString()}
 */

`;

    // Add helper types at the end
    const helperTypes = `

// Helper types for table operations
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
`;

    // Write the file
    writeFileSync(typesFile, header + types + helperTypes);
    
    console.log(`✅ Types generated successfully: ${typesFile}\n`);
  } catch (error) {
    console.error('Failed to generate types:', error.message);
    console.error('\nMake sure:');
    console.error('  1. Supabase CLI is installed');
    console.error('  2. You are logged in: supabase login');
    console.error('  3. The project ID is correct');
    process.exit(1);
  }
}

main();
