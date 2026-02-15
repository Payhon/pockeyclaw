# VibeFast Pro Supabase Backend

This package provides the complete Supabase backend implementation for VibeFast Pro, including database schema, authentication, Edge Functions for AI operations, and file storage.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Setup Guide](#setup-guide)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Database Schema](#database-schema)
- [Edge Functions](#edge-functions)
- [Storage Buckets](#storage-buckets)
- [Usage](#usage)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before you begin, ensure you have:

1. **Node.js 18+** installed
2. **pnpm** package manager (`npm install -g pnpm`)
3. **Supabase CLI** installed:
   ```bash
   npm install -g supabase
   # or
   brew install supabase/tap/supabase
   ```
4. **Supabase account** with a project created at [supabase.com](https://supabase.com)
5. **API keys** for AI providers:
   - OpenAI API key from [platform.openai.com](https://platform.openai.com/api-keys)
   - Google Gemini API key from [aistudio.google.com](https://aistudio.google.com/app/apikey)

## Quick Start

```bash
# 1. Navigate to the backend package
cd packages/backend

# 2. Copy environment template
cp .env.example .env.local

# 3. Edit .env.local with your Supabase credentials
# Get these from: https://supabase.com/dashboard/project/YOUR_PROJECT/settings/api

# 4. Login to Supabase CLI
supabase login

# 5. Run the setup script (does everything!)
pnpm setup
```

That's it! The setup script will:
- Link to your Supabase project
- Apply all database migrations
- Create storage buckets
- Generate TypeScript types
- Deploy Edge Functions
- Configure secrets

## Project Structure

```
packages/backend/
├── supabase/
│   ├── migrations/              # SQL schema migrations
│   │   ├── 20241128000001_initial_schema.sql
│   │   ├── 20241128000002_rls_policies.sql
│   │   ├── 20241128000003_auth_triggers.sql
│   │   ├── 20241128000004_database_functions.sql
│   │   └── 20241128000005_storage_buckets.sql
│   ├── functions/               # Edge Functions (Deno)
│   │   ├── chat-stream/         # AI chat with streaming
│   │   ├── generate-image/      # AI image generation
│   │   └── analyze-image/       # AI image analysis
│   └── config.toml              # Supabase configuration
├── src/
│   ├── lib/
│   │   └── supabase.ts          # Client initialization
│   ├── services/                # Service layer modules
│   │   ├── users.ts
│   │   ├── conversations.ts
│   │   ├── messages.ts
│   │   ├── payments.ts
│   │   ├── device-grants.ts
│   │   ├── recordings.ts
│   │   ├── push-notifications.ts
│   │   ├── storage.ts
│   │   ├── otp.ts
│   │   ├── password-reset.ts
│   │   └── image-analyses.ts
│   ├── types/
│   │   ├── database.ts          # Auto-generated types
│   │   └── index.ts             # Type exports
│   └── index.ts                 # Package exports
├── scripts/
│   ├── setup-cloud.mjs          # Full setup script
│   ├── push-secrets.sh          # Push secrets to Supabase
│   └── generate-types.mjs       # Generate TypeScript types
├── .env.example                 # Environment template
├── package.json
└── README.md
```

## Setup Guide

### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization and enter project details
4. Wait for the project to be provisioned (~2 minutes)

### Step 2: Get Your Credentials

From your Supabase Dashboard > Project Settings > API:

- **Project URL**: `https://xxxxx.supabase.co`
- **anon public key**: Safe for client-side use
- **service_role key**: Server-side only, bypasses RLS
- **Project Reference**: Found in the URL or settings

### Step 3: Configure Environment

```bash
# Copy the template
cp .env.example .env.local

# Edit with your values
nano .env.local  # or use your preferred editor
```

Required variables:
```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-publishable-key
SUPABASE_SECRET_KEY=your-secret-key
SUPABASE_PROJECT_ID=your-project-ref
OPENAI_API_KEY=sk-your-openai-key
GEMINI_API_KEY=your-gemini-key
```

### Step 4: Run Setup

```bash
# Full automated setup
pnpm setup

# Or with options:
pnpm setup --skip-secrets     # Skip secrets configuration
pnpm setup --skip-functions   # Skip Edge Functions deployment
pnpm setup --skip-types       # Skip type generation
pnpm setup --verbose          # Show detailed output
```

### Step 5: Configure OAuth (Optional)

For social login (Google, Apple, GitHub), configure providers in:
Supabase Dashboard > Authentication > Providers

## Environment Variables

### Required for Backend

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `SUPABASE_URL` | Project URL | Dashboard > Settings > API |
| `SUPABASE_PUBLISHABLE_KEY` | Public publishable key | Dashboard > Settings > API |
| `SUPABASE_SECRET_KEY` | Secret key | Dashboard > Settings > API |
| `SUPABASE_PROJECT_ID` | Project reference | Dashboard > Settings > General |

### Required for Edge Functions

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `OPENAI_API_KEY` | OpenAI API key | [platform.openai.com](https://platform.openai.com/api-keys) |
| `GEMINI_API_KEY` | Google Gemini key | [aistudio.google.com](https://aistudio.google.com/app/apikey) |

### Optional

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `TAVILY_API_KEY` | Web search tool | [tavily.com](https://tavily.com) |

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm setup` | Full automated setup |
| `pnpm db:push` | Push migrations to Supabase |
| `pnpm db:generate-types` | Generate TypeScript types |
| `pnpm db:reset` | Reset database (⚠️ destructive!) |
| `pnpm db:diff` | Show schema differences |
| `pnpm link` | Link to Supabase project |
| `pnpm functions:deploy` | Deploy all Edge Functions |
| `pnpm functions:deploy:chat` | Deploy chat-stream function |
| `pnpm functions:deploy:image` | Deploy generate-image function |
| `pnpm functions:deploy:analyze` | Deploy analyze-image function |
| `pnpm functions:list` | List deployed functions |
| `pnpm secrets:push` | Push secrets to Supabase |
| `pnpm secrets:list` | List configured secrets |
| `pnpm test` | Run tests |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm typecheck` | TypeScript type checking |

## Database Schema

The backend creates 14 tables:

| Table | Description |
|-------|-------------|
| `users` | User profiles (extends auth.users) |
| `conversations` | Chat conversations |
| `messages` | Chat messages |
| `purchases` | Credit purchases |
| `device_grants` | Initial credit grants |
| `push_tokens` | Push notification tokens |
| `recordings` | Audio recordings |
| `image_analyses` | Image analysis results |
| `generated_images` | AI-generated images |
| `password_reset_tokens` | Password reset tokens |

All tables have Row Level Security (RLS) enabled to ensure users can only access their own data.

## Edge Functions

### chat-stream
AI chat with streaming responses using Server-Sent Events (SSE).

```typescript
// POST /functions/v1/chat-stream
{
  conversationId: string;
  message: string;
  attachments?: Attachment[];
  preferredModel?: string;
}
```

### generate-image
AI image generation using OpenAI DALL-E or Google Gemini.

```typescript
// POST /functions/v1/generate-image
{
  prompt: string;
  provider: 'openai' | 'gemini';
  model?: string;
}
```

### analyze-image
AI image analysis with customizable preferences.

```typescript
// POST /functions/v1/analyze-image
{
  images: string[];  // base64 encoded
  preferences: {
    goal: string;
    feedbackStyle: string;
  };
}
```

## Storage Buckets

| Bucket | Public | Description |
|--------|--------|-------------|
| `avatars` | ✅ | User profile pictures |
| `chat-attachments` | ❌ | Files attached to messages |
| `generated-images` | ❌ | AI-generated images |
| `recordings` | ❌ | Audio recordings |

All private buckets use user-scoped paths (`{user_id}/filename`) with RLS policies.

## Usage

### In React Native App

```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY
);

// Authentication
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password',
});

// Query data
const { data: messages } = await supabase
  .from('messages')
  .select('*')
  .eq('conversation_id', conversationId)
  .order('created_at', { ascending: true });

// Call Edge Function
const response = await supabase.functions.invoke('chat-stream', {
  body: { conversationId, message: 'Hello!' },
});
```

### Using Service Layer

```typescript
import { 
  conversationsService, 
  messagesService 
} from '@vibefast/backend';

// Get or create default conversation
const conversation = await conversationsService.getOrCreateDefault(supabase);

// Store a message
await messagesService.storeMessage(supabase, {
  conversationId: conversation.id,
  authorType: 'user',
  text: 'Hello!',
});

// List messages
const messages = await messagesService.listMessages(supabase, conversation.id);
```

## Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run specific test file
pnpm test src/services/messages.test.ts
```

Tests use Vitest and fast-check for property-based testing.

## Troubleshooting

### "Project not linked"

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_ID
```

### "Permission denied" on migrations

Check that your service role key is correct and has admin access.

### Edge Functions not working

1. Check secrets are configured: `pnpm secrets:list`
2. Check function logs in Supabase Dashboard > Edge Functions
3. Redeploy: `pnpm functions:deploy`

### Type generation fails

```bash
# Make sure you're logged in
supabase login

# Regenerate types
pnpm db:generate-types
```

### RLS blocking queries

Ensure you're using an authenticated client. The anon key alone won't pass RLS policies that require `auth.uid()`.

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com)
- [VibeFast Pro Issues](https://github.com/your-org/vibefast-pro/issues)
