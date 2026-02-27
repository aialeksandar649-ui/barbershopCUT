import { useState, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { Text, Button } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';
import { setupPushNotifications, sendTestNotification, type PushSetupState } from '../../../../src/notifications/pushSetup';

const ICON_SIZE = 64;
const CHECK_SIZE = 22;

function StatusRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <View style={styles.statusRow}>
      <Ionicons
        name={ok ? 'checkmark-circle' : 'close-circle-outline'}
        size={CHECK_SIZE}
        color={ok ? colors.success : colors.textMuted}
        style={styles.statusIcon}
      />
      <Text variant="body" color="text" style={styles.statusLabel}>
        {label}
      </Text>
    </View>
  );
}

export default function NotificationsScreen() {
  const { t } = useLocale();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<PushSetupState | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let mounted = true;
    setupPushNotifications().then((s) => {
      if (mounted) setState(s);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSendTest = async () => {
    if (!state || sending) return;
    setSending(true);
    const result = await sendTestNotification(state.pushToken);
    setSending(false);
    if (!result.success && result.error) {
      // Could show alert - for now we ignore
    }
  };

  const enabled = state?.permissionsGranted ?? false;
  const subscriptionOk = state?.subscriptionSynced ?? false;
  const tokenOk = state?.tokenSynced ?? false;
  const permsOk = state?.permissionsGranted ?? false;

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <TouchableOpacity
        style={[styles.backBtn, { top: insets.top + spacing.sm }]}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={28} color={colors.text} />
      </TouchableOpacity>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: spacing.lg + insets.left,
            paddingRight: spacing.lg + insets.right,
            paddingBottom: insets.bottom + spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.bellSection}>
          <View style={styles.bellRingOuter} />
          <View style={styles.bellRingMid} />
          <View style={styles.bellRingInner}>
            <Ionicons name="notifications" size={ICON_SIZE} color={colors.text} />
          </View>
        </View>

        <Text variant="h1" color="text" style={styles.title}>
          {t('profile.notificationsEnabled')}
        </Text>
        <Text variant="body" color="textSecondary" style={styles.description}>
          {t('profile.notificationsDescription')}
        </Text>

        {state === null ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color={colors.gold} />
          </View>
        ) : (
          <View style={styles.statusList}>
            <StatusRow label={t('profile.subscriptionSynced')} ok={subscriptionOk} />
            <StatusRow label={t('profile.tokenSynced')} ok={tokenOk} />
            <StatusRow label={t('profile.permissionsEnabled')} ok={permsOk} />
          </View>
        )}

        {state?.error === 'expo_go' && (
          <>
            <Text variant="caption" color="textMuted" style={styles.expoGoNote}>
              {t('profile.notificationsExpoGo')}
            </Text>
            <Text variant="caption" color="textMuted" style={styles.expoGoNote}>
              {t('profile.notificationsInstallApp')}
            </Text>
          </>
        )}

        <View style={styles.buttons}>
          <Button
            variant="outline"
            title={t('common.back')}
            onPress={() => router.back()}
            style={styles.btnBack}
          />
          <Button
            variant="cta"
            title={t('profile.sendTestNotification')}
            onPress={handleSendTest}
            loading={sending}
            disabled={!enabled || sending}
            style={styles.btnSend}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  scroll: {
    flex: 1,
  },
  backBtn: {
    position: 'absolute',
    left: spacing.lg,
    zIndex: 10,
  },
  content: {
    flex: 1,
    paddingTop: 40,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  bellSection: {
    position: 'relative',
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  bellRingOuter: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 1,
    borderColor: colors.textMuted,
    borderStyle: 'dashed',
    opacity: 0.6,
  },
  bellRingMid: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: colors.textMuted,
    borderStyle: 'dashed',
    opacity: 0.5,
  },
  bellRingInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 22,
    paddingHorizontal: spacing.md,
  },
  loadingWrap: {
    paddingVertical: spacing.lg,
  },
  statusList: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    marginRight: spacing.sm,
  },
  statusLabel: {
    fontSize: fontSizes.base,
    fontStyle: 'italic',
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
  btnBack: {
    flex: 1,
  },
  btnSend: {
    flex: 1,
  },
  expoGoNote: {
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
});
