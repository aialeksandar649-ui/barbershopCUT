import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { fontSizes, fontWeights, lineHeights } from '../../theme/typography';

type Variant = 'h1' | 'h2' | 'h3' | 'body' | 'bodySmall' | 'caption' | 'label';

export interface TextProps extends RNTextProps {
  variant?: Variant;
  color?: keyof typeof colors;
  center?: boolean;
}

const variantStyles: Record<Variant, RNTextProps['style']> = {
  h1: { fontSize: fontSizes['3xl'], fontWeight: fontWeights.bold, lineHeight: fontSizes['3xl'] * lineHeights.tight },
  h2: { fontSize: fontSizes['2xl'], fontWeight: fontWeights.bold, lineHeight: fontSizes['2xl'] * lineHeights.tight },
  h3: { fontSize: fontSizes.xl, fontWeight: fontWeights.semibold, lineHeight: fontSizes.xl * lineHeights.tight },
  body: { fontSize: fontSizes.base, fontWeight: fontWeights.normal, lineHeight: fontSizes.base * lineHeights.normal },
  bodySmall: { fontSize: fontSizes.sm, fontWeight: fontWeights.normal, lineHeight: fontSizes.sm * lineHeights.normal },
  caption: { fontSize: fontSizes.xs, fontWeight: fontWeights.normal, lineHeight: fontSizes.xs * lineHeights.normal },
  label: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, lineHeight: fontSizes.sm * lineHeights.normal },
};

export function Text({ variant = 'body', color = 'text', center, style, ...props }: TextProps) {
  return (
    <RNText
      style={[
        styles.base,
        variantStyles[variant],
        { color: colors[color] },
        center && styles.center,
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  base: {},
  center: { textAlign: 'center' },
});
