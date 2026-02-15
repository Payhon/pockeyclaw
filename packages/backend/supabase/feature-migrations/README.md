# Feature Migrations

This directory contains modular SQL migration files for CLI-addable features.

## Usage

When the CLI adds a feature (e.g., `vf add chatbot`), it should:

1. Copy the corresponding migration file to `migrations/` with a timestamp prefix
2. Run `supabase db push` or instruct the user to apply the migration

## Available Migrations

| Feature         | File                  | Tables                  | Storage Buckets  |
| --------------- | --------------------- | ----------------------- | ---------------- |
| chatbot         | `chatbot.sql`         | conversations, messages | chat-attachments |
| payments        | `payments.sql`        | purchases               | -                |
| audio-recorder  | `recordings.sql`      | recordings              | recordings       |
| image-analysis  | `image_analysis.sql`  | image_analyses          | -                |
| image-generator | `image_generator.sql` | generated_images        | generated-images |

## Notes

- All migrations use `IF NOT EXISTS` / `ON CONFLICT DO NOTHING` for idempotency
- RLS policies are included in each migration
- Storage buckets and their policies are bundled together
