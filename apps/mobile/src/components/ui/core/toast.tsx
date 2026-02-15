import { Appearance } from 'react-native';
import { useColorScheme } from 'react-native-css-interop';
import { toast } from 'sonner-native';

import colors from '@/components/ui/colors';

// Get current color scheme (fallback for non-hook usage)
const getCurrentColorScheme = () => {
  return Appearance.getColorScheme() || 'light';
};

// Helper function to extract error messages
const extractError = (data: unknown): string => {
  if (typeof data === 'string') {
    return data;
  }
  if (Array.isArray(data)) {
    const messages = data.map((item) => {
      return `  ${extractError(item)}`;
    });

    return `${messages.join('')}`;
  }

  if (typeof data === 'object' && data !== null) {
    const messages = Object.entries(data).map((item) => {
      const [key, value] = item;
      const separator = Array.isArray(value) ? ':\n ' : ': ';

      return `- ${key}${separator}${extractError(value)} \n `;
    });
    return `${messages.join('')} `;
  }
  return 'Something went wrong ';
};

// Toast utility functions that integrate with your theme
export const useToast = () => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Base toast options that match your theme
  const getBaseOptions = () => ({
    style: {
      backgroundColor: isDark ? colors.neutral[900] : colors.white,
      borderColor: isDark ? colors.neutral[600] : colors.neutral[300],
      borderWidth: 1.5,
    },
    duration: 2000,
  });

  return {
    // Success toast
    success: (message: string, options?: any) => {
      return toast.success(message, {
        ...getBaseOptions(),
        style: {
          ...getBaseOptions().style,
          backgroundColor: isDark ? colors.success[800] : colors.success[50],
          borderColor: colors.success[500],
        },
        ...options,
      });
    },

    // Error toast
    error: (message: string, options?: any) => {
      return toast.error(message, {
        ...getBaseOptions(),
        style: {
          ...getBaseOptions().style,
          backgroundColor: isDark ? colors.danger[800] : colors.danger[50],
          borderColor: colors.danger[500],
        },
        duration: 5000, // Longer duration for errors
        ...options,
      });
    },

    // Warning toast
    warning: (message: string, options?: any) => {
      return toast.warning(message, {
        ...getBaseOptions(),
        style: {
          ...getBaseOptions().style,
          backgroundColor: isDark ? colors.warning[800] : colors.warning[50],
          borderColor: colors.warning[500],
        },
        ...options,
      });
    },

    // Info toast (default)
    info: (message: string, options?: any) => {
      return toast(message, {
        ...getBaseOptions(),
        style: {
          ...getBaseOptions().style,
          backgroundColor: isDark ? colors.primary[800] : colors.primary[50],
          borderColor: colors.primary[500],
        },
        ...options,
      });
    },

    // Basic toast
    show: (message: string, options?: any) => {
      return toast(message, {
        ...getBaseOptions(),
        ...options,
      });
    },

    // Loading toast
    loading: (message: string, options?: any) => {
      return toast.loading(message, {
        ...getBaseOptions(),
        ...options,
      });
    },

    // Promise toast
    promise: <T,>(
      promise: Promise<T>,
      options: {
        loading: string;
        success: string | ((data: T) => string);
        error: string | ((error: any) => string);
      },
    ) => {
      return toast.promise(promise, {
        loading: options.loading,
        success:
          typeof options.success === 'string'
            ? () => options.success as string
            : options.success,
        error:
          typeof options.error === 'string'
            ? () => options.error as string
            : options.error,
        ...getBaseOptions(),
      });
    },

    // Dismiss toasts
    dismiss: (id?: string | number) => {
      if (id) {
        toast.dismiss(id.toString());
      } else {
        toast.dismiss();
      }
    },
  };
};

export const showError = (error: Error | { response?: { data: unknown } }) => {
  if (__DEV__) {
    console.log('Error details:', error);
  }

  const isDark = getCurrentColorScheme() === 'dark';
  const description = extractError(
    'response' in error ? error.response?.data : error,
  ).trimEnd();

  toast.error('Error', {
    description: description || 'An unexpected error occurred',
    style: {
      backgroundColor: isDark ? colors.danger[800] : colors.danger[50],
      borderColor: colors.danger[500],
      borderWidth: 1,
    },
    duration: 5000,
  });
};

export const showErrorMessage = (message = 'Something went wrong') => {
  const isDark = getCurrentColorScheme() === 'dark';
  toast.error(message, {
    style: {
      backgroundColor: isDark ? colors.danger[800] : colors.danger[50],
      borderColor: colors.danger[500],
      borderWidth: 1,
    },
    duration: 4000,
  });
};

// Re-export extractError for external usage
export { extractError };
