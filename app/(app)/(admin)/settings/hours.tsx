import { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { useShopSettings, updateShopSettings } from '../../../../src/hooks';
import { Text, Card, Button, Input } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing } from '../../../../src/theme/spacing';

export default function AdminSettingsHoursScreen() {
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { data: shopSettings, loading, refetch } = useShopSettings();
  const [openTime, setOpenTime] = useState('');
  const [closeTime, setCloseTime] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (shopSettings) {
      setOpenTime(shopSettings.open_time);
      setCloseTime(shopSettings.close_time);
    }
  }, [shopSettings?.open_time, shopSettings?.close_time]);

  const handleSave = async () => {
    setError('');
    if (!openTime.trim() || !closeTime.trim()) return;
    setSaving(true);
    const { error: err } = await updateShopSettings({ open_time: openTime.trim(), close_time: closeTime.trim() });
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    await refetch();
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
        { paddingTop: spacing.lg, paddingBottom: insets.bottom + spacing.xl, paddingHorizontal: spacing.lg },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Card style={styles.card}>
        <Input
          label={t('admin.openTime')}
          value={openTime}
          onChangeText={setOpenTime}
          placeholder={t('admin.placeholderTimeOpen')}
        />
        <Input
          label={t('admin.closeTime')}
          value={closeTime}
          onChangeText={setCloseTime}
          placeholder={t('admin.placeholderTimeClose')}
        />
        {error ? (
          <Text variant="caption" color="error" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Button
          title={t('admin.save')}
          onPress={handleSave}
          loading={saving}
          style={styles.saveBtn}
        />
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
    padding: spacing.lg,
  },
  error: {
    marginBottom: spacing.sm,
  },
  saveBtn: {
    marginTop: spacing.sm,
  },
});
