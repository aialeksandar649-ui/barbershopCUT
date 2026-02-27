import { useState, useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { ImageBackground, ScrollView, View, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { Text, Button, Input } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';
import { supabase } from '../../../../src/lib/supabase';

const HERO_HEIGHT_RATIO = 0.38;
const AVATAR_SIZE = 120;
const CAMERA_ICON_SIZE = 36;

export default function ProfileEditScreen() {
  const { t } = useLocale();
  const { session, profile, refetchProfile } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const heroHeight = height * HERO_HEIGHT_RATIO;

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const email = session?.user?.email ?? '';

  useEffect(() => {
    setFullName(profile?.full_name ?? '');
    setPhone(profile?.phone ?? '');
  }, [profile?.full_name, profile?.phone]);

  const handleSave = async () => {
    setError('');
    setSaving(true);
    const { error: err } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
      })
      .eq('id', session?.user?.id ?? '');
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    await refetchProfile();
    router.back();
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <TouchableOpacity
        style={[styles.backBtn, { top: insets.top + spacing.sm }]}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={28} color={colors.text} />
      </TouchableOpacity>

      <ImageBackground
        source={require('../../../../assets/profile-settings-hero.png')}
        style={[styles.hero, { width, height: heroHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.heroOverlay]} />
        <View style={styles.heroContent}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={56} color={colors.textMuted} />
            </View>
            <TouchableOpacity style={styles.cameraBtn}>
              <Ionicons name="camera" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
          <Text variant="h2" color="text" style={styles.userName}>
            {fullName || t('profile.fullName')}
          </Text>
        </View>
      </ImageBackground>

      <View style={styles.divider} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: spacing.lg + insets.left,
            paddingRight: spacing.lg + insets.right,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Input
          label={t('profile.fullName')}
          value={fullName}
          onChangeText={setFullName}
          placeholder={t('profile.fullName')}
          style={[styles.input, styles.inputPrimary]}
        />
        <Input
          label={t('profile.emailAddress')}
          value={email}
          editable={false}
          style={[styles.input, styles.inputSecondary]}
        />
        <Input
          label={t('profile.mobileNumber')}
          value={phone}
          onChangeText={setPhone}
          placeholder={t('profile.phonePlaceholder')}
          keyboardType="phone-pad"
          style={[styles.input, styles.inputSecondary]}
        />
        {error ? (
          <Text variant="caption" color="error" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Button
          variant="cta"
          title={t('profile.save')}
          onPress={handleSave}
          loading={saving}
          style={styles.saveBtn}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.backgroundPure,
  },
  backBtn: {
    position: 'absolute',
    left: spacing.lg,
    zIndex: 10,
  },
  hero: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  heroOverlay: {
    backgroundColor: colors.heroOverlay,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: spacing.lg,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.listSeparator,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraBtn: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: CAMERA_ICON_SIZE,
    height: CAMERA_ICON_SIZE,
    borderRadius: CAMERA_ICON_SIZE / 2,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.text,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: colors.listSeparator,
    marginHorizontal: spacing.lg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: sectionGap,
    paddingBottom: spacing.xl,
  },
  input: {
    marginBottom: spacing.lg,
  },
  inputPrimary: {
    backgroundColor: '#FFFFFF',
    color: '#000000',
  },
  inputSecondary: {
    backgroundColor: colors.surface,
    color: colors.textMuted,
  },
  error: {
    marginBottom: spacing.sm,
  },
  saveBtn: {
    marginTop: spacing.md,
  },
});
