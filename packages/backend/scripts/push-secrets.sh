#!/bin/bash

# Push secrets to Supabase Edge Functions
# 
# Usage: 
#   pnpm secrets:push           # Push all secrets from .env.local
#   pnpm secrets:push --list    # List current secrets
#   pnpm secrets:push --unset   # Unset all secrets
#
# Required secrets for Edge Functions:
#   - OPENAI_API_KEY    (for chat-stream, generate-image)
#   - GEMINI_API_KEY    (for generate-image with Gemini provider)
#   - TAVILY_API_KEY    (for web search tool in chat)

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Load environment variables from .env.local
if [ -f .env.local ]; then
  set -a
  source .env.local
  set +a
fi

# Check for project ID
if [ -z "$SUPABASE_PROJECT_ID" ]; then
  echo -e "${RED}Error: SUPABASE_PROJECT_ID is not set${NC}"
  echo "Please set it in your .env.local file"
  exit 1
fi

# Parse arguments
LIST_ONLY=false
UNSET_ALL=false

for arg in "$@"; do
  case $arg in
    --list)
      LIST_ONLY=true
      ;;
    --unset)
      UNSET_ALL=true
      ;;
  esac
done

echo -e "${BLUE}Supabase Project: ${NC}$SUPABASE_PROJECT_ID"
echo ""

# List only mode
if [ "$LIST_ONLY" = true ]; then
  echo -e "${BLUE}Current secrets:${NC}"
  supabase secrets list --project-ref "$SUPABASE_PROJECT_ID"
  exit 0
fi

# Unset all mode
if [ "$UNSET_ALL" = true ]; then
  echo -e "${YELLOW}Unsetting all secrets...${NC}"
  supabase secrets unset OPENAI_API_KEY GEMINI_API_KEY TAVILY_API_KEY --project-ref "$SUPABASE_PROJECT_ID" 2>/dev/null || true
  echo -e "${GREEN}Done!${NC}"
  exit 0
fi

# Push secrets
echo -e "${BLUE}Pushing secrets to Supabase Edge Functions...${NC}"
echo ""

SECRETS_SET=0
SECRETS_MISSING=0

# Function to set a secret
set_secret() {
  local key=$1
  local value=$2
  
  if [ -n "$value" ]; then
    echo -e "  Setting ${GREEN}$key${NC}..."
    if supabase secrets set "$key=$value" --project-ref "$SUPABASE_PROJECT_ID" 2>/dev/null; then
      ((SECRETS_SET++))
    else
      echo -e "  ${RED}Failed to set $key${NC}"
    fi
  else
    echo -e "  ${YELLOW}Skipping $key (not set in .env.local)${NC}"
    ((SECRETS_MISSING++))
  fi
}

# Push AI provider keys
set_secret "OPENAI_API_KEY" "$OPENAI_API_KEY"
set_secret "GEMINI_API_KEY" "$GEMINI_API_KEY"
set_secret "TAVILY_API_KEY" "$TAVILY_API_KEY"

echo ""
echo -e "${GREEN}✅ Secrets configured: $SECRETS_SET${NC}"

if [ $SECRETS_MISSING -gt 0 ]; then
  echo -e "${YELLOW}⚠️  Secrets skipped: $SECRETS_MISSING${NC}"
fi

echo ""
echo -e "${BLUE}Current secrets:${NC}"
supabase secrets list --project-ref "$SUPABASE_PROJECT_ID"

echo ""
echo -e "${GREEN}Done!${NC}"
echo ""
echo "Note: Edge Functions will automatically use these secrets."
echo "Redeploy functions if you updated secrets: pnpm functions:deploy"
