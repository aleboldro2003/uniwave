import React from 'react';
import { TextInput, StyleSheet, View, Text, TextInputProps } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...props }: InputProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[
            styles.label, 
            { color: isDark ? '#fafafa' : '#18181b' }
        ]}>
            {label}
        </Text>
      )}
      <TextInput
        style={[
            styles.input,
            { 
                color: theme.text,
                borderColor: error ? '#ef4444' : (isDark ? '#27272a' : '#e4e4e7'), // destructive or input
                backgroundColor: 'transparent',
            },
            style
        ]}
        placeholderTextColor={isDark ? '#71717a' : '#a1a1aa'} // muted-foreground
        {...props}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderRadius: 6, // radius-md
    paddingHorizontal: 12,
    fontSize: 14,
  },
  error: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
  },
});

