# Shared UI Package

This package contains shared React Native components that work across both web (Next.js) and mobile (Expo) applications.

## Components

### SharedButton

A cross-platform button component with variant support.

**Props:**

- `title` (string): Button text
- `onPress` (() => void): Click/press handler
- `variant` ('primary' | 'secondary'): Button style variant (default: 'primary')

**Usage:**

```tsx
import { SharedButton } from 'ui';

<SharedButton
  title="Click Me"
  onPress={() => console.log('Pressed!')}
  variant="primary"
/>;
```

### SharedCard

A card component for displaying content with title, description, and emoji.

**Props:**

- `title` (string): Card title
- `description` (string): Card description text
- `emoji` (string): Emoji to display (default: '📦')

**Usage:**

```tsx
import { SharedCard } from 'ui';

<SharedCard
  emoji="✨"
  title="Card Title"
  description="This is a description of the card content."
/>;
```

## Development

Build the package:

```bash
pnpm build
```

## Notes

- All components use React Native primitives (View, Text, TouchableOpacity) for maximum compatibility
- Styling is done with inline styles to ensure consistency across platforms
- Components are fully typed with TypeScript
