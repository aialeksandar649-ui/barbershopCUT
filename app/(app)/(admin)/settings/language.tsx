import { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { useShopSettings, updateShopSettings } from '../../../../src/hooks';
import type { ShopDefaultLanguage } from '../../../../src/types/database';
import { Text, Card, Button } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing } from '../../../../src/theme/spacing';

export default function AdminSettingsLanguageScreen() {
  const { t, setLocale, locale } = useLocale();
  const insets = useSafeAreaInsets();
  const { data: shopSettings, loading, refetch } = useShopSettings();
  const [saving, setSaving] = useState(false);
  const activeLang = locale;

  const setLanguage = async (lang: ShopDefaultLanguage) => {
    setSaving(true);
    const { error } = await updateShopSettings({ default_language: lang });
    if (!error) {
      setLocale(lang);
      await refetch();
    }
    setSaving(false);
  };

  if (loading && !shopSettings) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top, paddingHorizontal: spacing.lg }]}>
        <Text variant="body" color="textMuted">{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: spacing.md, paddingBottom: insets.bottom + spacing.xl, paddingHorizontal: spacing.lg },
      ]}
    >
      <Card style={styles.card}>
        <View style={styles.langRow}>
          <Button
            variant={activeLang === 'sr' ? 'primary' : 'outline'}
            title={t('profile.languageSr')}
            onPress={() => setLanguage('sr')}
            disabled={saving}
            style={styles.langBtn}
          />
          <Button
            variant={activeLang === 'en' ? 'primary' : 'outline'}
            title={t('profile.languageEn')}
            onPress={() => setLanguage('en')}
            disabled={saving}
            style={styles.langBtn}
          />
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  content: {},
  card: {
    padding: spacing.md,
    alignSelf: 'stretch',
    maxWidth: 320,
  },
  langRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  langBtn: {
    flex: 1,
    minWidth: 100,
    minHeight: 40,
    paddingVertical: 10,
  },
});
