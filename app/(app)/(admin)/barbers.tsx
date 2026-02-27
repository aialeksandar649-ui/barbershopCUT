import { useState } from 'react';
import { useWindowDimensions, ScrollView, Switch, View, ImageBackground, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocale } from '../../../src/contexts/LocaleContext';
import { useAdminBarbers, updateBarberActive, updateBarberProfession, assignBarberByEmail, type BarberProfession } from '../../../src/hooks';
import { Text, Input, Button } from '../../../src/components/ui';
import { colors } from '../../../src/theme/colors';
import { spacing, sectionGap } from '../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../src/theme/typography';

const PROFESSIONS: BarberProfession[] = ['pocetnik', 'ekspert', 'senior'];

const HEADER_HEIGHT_RATIO = 0.32;

export default function AdminBarbersScreen() {
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;
  const { data: barbers, loading, error, refetch } = useAdminBarbers();

  const [addEmail, setAddEmail] = useState('');
  const [addBarberSubmitting, setAddBarberSubmitting] = useState(false);

  const handleAddBarberByEmail = async () => {
    const email = addEmail.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      Alert.alert(t('tabs.admin.barbers'), t('admin.addBarberInvalidEmail'));
      return;
    }
    setAddBarberSubmitting(true);
    const { error: err } = await assignBarberByEmail(email);
    setAddBarberSubmitting(false);
    if (err) {
      Alert.alert(t('tabs.admin.barbers'), err.message);
      return;
    }
    setAddEmail('');
    await refetch();
    Alert.alert(t('tabs.admin.barbers'), t('admin.addBarberSuccess'));
  };

  const onToggle = async (id: string, active: boolean) => {
    await updateBarberActive(id, !active);
    await refetch();
  };

  const onProfession = async (id: string, profession: BarberProfession) => {
    await updateBarberProfession(id, profession);
    await refetch();
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../assets/frizeri-hero.png')}
        style={[styles.header, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.headerOverlay]} />
        <View style={styles.headerContent}>
          <Text variant="h1" color="text" style={styles.headerTitle}>
            {t('app.name')}
          </Text>
          <Text variant="h2" color="text" style={styles.headerSubtitle}>
            {t('tabs.admin.barbers')}
          </Text>
        </View>
      </ImageBackground>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text variant="label" color="textSecondary" style={styles.sectionHeader}>
          {t('admin.addBarberByEmail')}
        </Text>
        <View style={styles.addBarberCard}>
          <Input
            label={t('auth.email')}
            value={addEmail}
            onChangeText={setAddEmail}
            placeholder={t('auth.placeholderEmail')}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            style={styles.addBarberInput}
          />
          <Button
            title={t('admin.addBarber')}
            onPress={handleAddBarberByEmail}
            disabled={addBarberSubmitting}
            style={styles.addBarberBtn}
          />
        </View>

        <Text variant="label" color="textSecondary" style={[styles.sectionHeader, styles.sectionHeaderList]}>
          {t('admin.barbersList')}
        </Text>

        {loading && (
          <Text variant="body" color="textMuted" style={styles.message}>
            {t('common.loading')}
          </Text>
        )}
        {error && (
          <Text variant="body" color="error" style={styles.message}>
            {error.message}
          </Text>
        )}
        {!loading && barbers.length === 0 && (
          <Text variant="body" color="textMuted" style={styles.message}>
            {t('admin.noBarbersHint')}
          </Text>
        )}
        {!loading && barbers.length > 0 && (
          <View style={styles.list}>
            {barbers.map((b) => (
              <View key={b.id} style={styles.listRow}>
                <View style={styles.listRowMain}>
                  <Text variant="body" style={styles.listRowLabel}>{b.display_name}</Text>
                  <Text variant="caption" color={b.active ? 'textSecondary' : 'textMuted'}>
                    {b.active ? t('admin.active') : t('admin.inactive')}
                  </Text>
                  <View style={styles.professionRow}>
                    {PROFESSIONS.map((prof) => (
                      <TouchableOpacity
                        key={prof}
                        onPress={() => onProfession(b.id, prof)}
                        style={[styles.professionChip, (b.profession ?? 'pocetnik') === prof && styles.professionChipActive]}
                      >
                        <Text variant="caption" color={(b.profession ?? 'pocetnik') === prof ? 'text' : 'textMuted'} style={styles.professionChipText}>
                          {t(`booking.profession${prof.charAt(0).toUpperCase()}${prof.slice(1)}`)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <Switch
                  value={b.active}
                  onValueChange={() => onToggle(b.id, b.active)}
                  trackColor={{ false: colors.border, true: colors.goldSubtle }}
                  thumbColor={b.active ? colors.gold : colors.textMuted}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  header: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  headerOverlay: {
    backgroundColor: colors.heroOverlay,
  },
  headerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  headerSubtitle: {
    marginTop: spacing.xs,
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.medium,
    color: colors.text,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: sectionGap,
    paddingBottom: spacing.xl,
  },
  sectionHeader: {
    marginBottom: spacing.sm,
    fontSize: fontSizes.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionHeaderList: {
    marginTop: sectionGap,
  },
  addBarberCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    padding: spacing.lg,
    marginBottom: spacing.sm,
  },
  addBarberInput: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.borderLight,
    paddingVertical: spacing.md,
    minHeight: 48,
  },
  addBarberBtn: {
    marginTop: spacing.xs,
    minHeight: 44,
    paddingVertical: spacing.sm,
  },
  message: {
    marginTop: spacing.sm,
  },
  list: {
    marginTop: spacing.md,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    marginBottom: spacing.sm,
  },
  listRowMain: {
    flex: 1,
  },
  listRowLabel: {
    fontWeight: fontWeights.medium,
    marginBottom: 2,
  },
  professionRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  professionChip: {
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.listSeparator,
  },
  professionChipActive: {
    borderColor: colors.gold,
    backgroundColor: colors.goldSubtle,
  },
  professionChipText: {
    fontSize: fontSizes.xs,
  },
});
