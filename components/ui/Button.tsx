import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, TouchableOpacityProps } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface ButtonProps extends TouchableOpacityProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  loading?: boolean;
  children: React.ReactNode;
}

export function Button({ 
  variant = 'default', 
  size = 'default', 
  loading = false, 
  children, 
  style, 
  disabled,
  ...props 
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  // Base styles replicating shadcn/ui
  const baseStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8, // radius-md
    opacity: disabled || loading ? 0.5 : 1,
  };

  // Size styles
  const sizeStyles: Record<string, ViewStyle> = {
    default: { height: 44, paddingHorizontal: 16, paddingVertical: 8 },
    sm: { height: 36, paddingHorizontal: 12 },
    lg: { height: 50, paddingHorizontal: 32 },
    icon: { height: 40, width: 40, padding: 0 },
  };

  // Variant Styles (Background & Border)
  const variantStyles: Record<string, ViewStyle> = {
    default: { 
        backgroundColor: isDark ? '#fafafa' : '#18181b', // primary
    },
    destructive: { 
        backgroundColor: '#ef4444', // destructive
    },
    outline: { 
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: isDark ? '#27272a' : '#e4e4e7', // input border
    },
    secondary: { 
        backgroundColor: isDark ? '#27272a' : '#f4f4f5', // secondary
    },
    ghost: { 
        backgroundColor: 'transparent',
    },
    link: { 
        backgroundColor: 'transparent',
    },
  };

  // Text Styles (Color)
  const textStyles: Record<string, TextStyle> = {
    default: { color: isDark ? '#18181b' : '#fafafa', fontWeight: '600' }, // primary-foreground
    destructive: { color: '#fafafa', fontWeight: '600' },
    outline: { color: isDark ? '#fafafa' : '#18181b', fontWeight: '600' },
    secondary: { color: isDark ? '#fafafa' : '#18181b', fontWeight: '600' },
    ghost: { color: isDark ? '#fafafa' : '#18181b', fontWeight: '600' },
    link: { color: isDark ? '#fafafa' : '#18181b', textDecorationLine: 'underline' },
  };

  return (
    <TouchableOpacity
      style={[baseStyle, sizeStyles[size], variantStyles[variant], style]}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={textStyles[variant]?.color} />
      ) : (
        <Text style={[textStyles[variant], { fontSize: 14 }]}>
            {typeof children === 'string' ? children : children}
        </Text>
      )}
    </TouchableOpacity>
  );
}

