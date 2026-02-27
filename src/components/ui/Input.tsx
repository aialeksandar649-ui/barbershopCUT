import React from 'react';
import { TextInput, TextInputProps, View, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { fontSizes } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import { Text } from './Text';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  large?: boolean;
}

export function Input({ label, error, large, style, ...props }: InputProps) {
  return (
    <View style={[styles.wrapper, large && styles.wrapperLarge]}>
      {label ? (
        <Text variant="label" color="textSecondary" style={styles.label}>
          {label}
        </Text>
      ) : null}
      <TextInput
        style={[styles.input, large && styles.inputLarge, error && styles.inputError, style]}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.gold}
        {...props}
      />
      {error ? (
        <Text variant="caption" color="error" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  wrapperLarge: {
    marginBottom: spacing.lg,
  },
  label: {
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    fontSize: fontSizes.base,
    color: colors.text,
  },
  inputLarge: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    fontSize: fontSizes.lg,
    borderWidth: 1,
    borderColor: colors.listSeparator,
  },
  inputError: {
    borderColor: colors.error,
  },
  error: {
    marginTop: spacing.sm,
  },
});
