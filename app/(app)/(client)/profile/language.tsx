import { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { Text, Button } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing } from '../../../../src/theme/spacing';

export default function ClientLanguageScreen() {
  const { t, locale, setLocale } = useLocale();
  const insets = useSafeAreaInsets();
  const [saving, setSaving] = useState(false);

  const activeLang = locale;

  const handleSetLang = async (lang: 'sr' | 'en') => {
    if (saving || activeLang === lang) return;
    setSaving(true);
    setLocale(lang);
    setSaving(false);
  };

  return (
    <ScrollView
      style={[styles.screen, { paddingTop: insets.top }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + spacing.xl, paddingHorizontal: spacing.lg },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Ionicons name="language-outline" size={24} color={colors.text} style={styles.headerIcon} />
        <Text variant="h1" color="text" style={styles.headerTitle}>
          {t('profile.language')}
        </Text>
      </View>

      <View style={styles.card}>
        <Text variant="body" color="textSecondary" style={styles.currentLabel}>
          {t('profile.languageValue')}
        </Text>
        <View style={styles.langRow}>
          <Button
            variant={activeLang === 'sr' ? 'primary' : 'outline'}
            title={t('profile.languageSr')}
            onPress={() => handleSetLang('sr')}
            disabled={saving}
            style={styles.langBtn}
          />
          <Button
            variant={activeLang === 'en' ? 'primary' : 'outline'}
            title={t('profile.languageEn')}
            onPress={() => handleSetLang('en')}
            disabled={saving}
            style={styles.langBtn}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  content: {
    paddingTop: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  headerIcon: {
    marginRight: spacing.sm,
  },
  headerTitle: {
    fontSize: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    padding: spacing.lg,
  },
  currentLabel: {
    marginBottom: spacing.md,
  },
  langRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  langBtn: {
    flex: 1,
    minHeight: 40,
  },
});

