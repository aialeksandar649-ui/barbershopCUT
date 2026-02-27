import { useState } from 'react';
import { useWindowDimensions, ImageBackground, ScrollView, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocale } from '../../../src/contexts/LocaleContext';
import { useAdminServices, createService, updateService, deleteService } from '../../../src/hooks';
import { Text, Card, Button, Input } from '../../../src/components/ui';
import { colors } from '../../../src/theme/colors';
import { spacing, sectionGap } from '../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../src/theme/typography';
import type { Service } from '../../../src/types/database';

const HEADER_HEIGHT_RATIO = 0.32;

export default function AdminServicesScreen() {
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;

  const { data: services, loading: servicesLoading, refetch: refetchServices } = useAdminServices();

  const [editingService, setEditingService] = useState<Service | null>(null);
  const [addingService, setAddingService] = useState(false);
  const [serviceName, setServiceName] = useState('');
  const [serviceDuration, setServiceDuration] = useState('');
  const [servicePrice, setServicePrice] = useState('');
  const [serviceSaving, setServiceSaving] = useState(false);
  const [serviceError, setServiceError] = useState('');

  const openAddService = () => {
    setAddingService(true);
    setEditingService(null);
    setServiceName('');
    setServiceDuration('');
    setServicePrice('');
    setServiceError('');
  };

  const openEditService = (s: Service) => {
    setEditingService(s);
    setAddingService(false);
    setServiceName(s.name);
    setServiceDuration(String(s.duration_minutes));
    setServicePrice(String(s.price));
    setServiceError('');
  };

  const cancelServiceForm = () => {
    setAddingService(false);
    setEditingService(null);
    setServiceError('');
  };

  const handleSaveService = async () => {
    setServiceError('');
    const name = serviceName.trim();
    const duration = Math.floor(Number(serviceDuration));
    const price = Number(servicePrice);
    if (!name || isNaN(duration) || duration < 0 || duration > 480 || isNaN(price) || price < 0) {
      setServiceError(t('admin.invalidService'));
      return;
    }
    setServiceSaving(true);
    if (editingService) {
      const { error } = await updateService(editingService.id, { name, duration_minutes: duration, price });
      setServiceSaving(false);
      if (error) {
        setServiceError(error.message);
        return;
      }
      cancelServiceForm();
      await refetchServices();
      return;
    }
    const { error } = await createService({ name, duration_minutes: duration, price });
    setServiceSaving(false);
    if (error) {
      setServiceError(error.message);
      return;
    }
    cancelServiceForm();
    await refetchServices();
  };

  const handleDeleteService = async (id: string) => {
    setServiceSaving(true);
    await deleteService(id);
    setServiceSaving(false);
    if (editingService?.id === id) cancelServiceForm();
    await refetchServices();
  };

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../assets/usluge-hero.png')}
        style={[styles.header, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.headerOverlay]} />
        <View style={styles.headerContent}>
          <Text variant="h1" color="text" style={styles.headerTitle}>
            {t('app.name')}
          </Text>
          <Text variant="h2" color="text" style={styles.headerSubtitle}>
            {t('tabs.admin.services')}
          </Text>
        </View>
      </ImageBackground>

      <View style={[styles.divider, { marginHorizontal: spacing.lg + insets.left }]} />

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
        {!addingService && !editingService && (
          <Button
            title={t('admin.addService')}
            variant="outline"
            onPress={openAddService}
            style={styles.addBtn}
          />
        )}

        {(addingService || editingService) && (
          <Card style={styles.formCard}>
            <Text variant="label" color="textSecondary" style={styles.formTitle}>
              {editingService ? t('admin.editService') : t('admin.addService')}
            </Text>
            <Input
              label={t('admin.serviceName')}
              value={serviceName}
              onChangeText={setServiceName}
              placeholder={t('admin.placeholderServiceName')}
            />
            <Input
              label={t('admin.duration')}
              value={serviceDuration}
              onChangeText={(v) => setServiceDuration(v.replace(/\D/g, ''))}
              placeholder={t('admin.placeholderDuration')}
              keyboardType="number-pad"
            />
            <Input
              label={t('admin.price')}
              value={servicePrice}
              onChangeText={setServicePrice}
              placeholder={t('admin.placeholderPrice')}
              keyboardType="decimal-pad"
            />
            {serviceError ? (
              <Text variant="caption" color="error" style={styles.formError}>
                {serviceError}
              </Text>
            ) : null}
            <View style={styles.formActions}>
              <Button
                title={t('admin.save')}
                onPress={handleSaveService}
                loading={serviceSaving}
                style={styles.formBtn}
              />
              <Button
                variant="outline"
                title={t('common.cancel')}
                onPress={cancelServiceForm}
                disabled={serviceSaving}
                style={styles.formBtn}
              />
            </View>
          </Card>
        )}

        {servicesLoading && (
          <Text variant="body" color="textMuted" style={styles.loadingHint}>
            {t('common.loading')}
          </Text>
        )}

        {!servicesLoading && services.length > 0 && (
          <View style={styles.serviceList}>
            <Text variant="h2" color="text" style={styles.listTitle}>
              {t('admin.servicesList')}
            </Text>
            {services.map((s) => (
              <View key={s.id} style={styles.serviceRow}>
                <View style={styles.serviceInfo}>
                  <Text variant="body" style={styles.serviceName}>
                    {s.name}
                  </Text>
                  <Text variant="caption" color="textSecondary">
                    {s.duration_minutes} {t('booking.min')} · €{Number(s.price).toFixed(2)}
                    {!s.active && ` · ${t('admin.inactive')}`}
                  </Text>
                </View>
                <View style={styles.serviceActions}>
                  <Button
                    variant="outline"
                    title={t('admin.editService')}
                    onPress={() => openEditService(s)}
                    style={styles.serviceBtn}
                  />
                  <Button
                    variant="outline"
                    title={t('admin.deleteService')}
                    onPress={() => handleDeleteService(s.id)}
                    style={[styles.serviceBtn, styles.serviceBtnDelete]}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        {!servicesLoading && services.length === 0 && !addingService && !editingService && (
          <Text variant="body" color="textMuted" style={styles.emptyHint}>
            {t('admin.noServicesYet')}
          </Text>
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
  divider: {
    height: 1,
    backgroundColor: colors.listSeparator,
    marginTop: 0,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    flexGrow: 0,
  },
  addBtn: {
    marginBottom: spacing.sm,
    paddingVertical: spacing.xs,
    minHeight: 36,
  },
  formCard: {
    marginBottom: spacing.sm,
    padding: spacing.sm,
  },
  formTitle: {
    marginBottom: spacing.xs,
  },
  formError: {
    marginBottom: spacing.xs,
  },
  formActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  formBtn: {
    flex: 1,
    paddingVertical: spacing.xs,
    minHeight: 36,
  },
  loadingHint: {
    marginTop: spacing.xs,
  },
  emptyHint: {
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  serviceList: {
    marginTop: spacing.sm,
  },
  listTitle: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xs,
  },
  serviceRow: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    marginBottom: spacing.sm,
  },
  serviceInfo: {
    marginBottom: spacing.xs,
  },
  serviceActions: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
  },
  serviceBtn: {
    flex: 1,
    minWidth: 0,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    minHeight: 32,
  },
  serviceBtnDelete: {
    borderColor: colors.error,
  },
  serviceName: {
    fontWeight: fontWeights.medium,
    fontSize: fontSizes.sm,
  },
});
