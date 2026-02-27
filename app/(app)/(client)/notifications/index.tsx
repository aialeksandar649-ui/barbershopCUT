import { useMemo, useState, useEffect } from 'react';
import { useWindowDimensions } from 'react-native';
import { ImageBackground, ScrollView, View, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../../../src/contexts/AuthContext';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { Text } from '../../../../src/components/ui';
import { useAppointments, type AppointmentWithDetails, barberName, serviceName } from '../../../../src/hooks/useAppointments';
import { formatDateInSarajevo, formatTimeInSarajevo, TZ_SARAJEVO } from '../../../../src/lib/slots';
import { toZonedTime } from 'date-fns-tz';
import { format, differenceInCalendarDays } from 'date-fns';
import { colors } from '../../../../src/theme/colors';
import { spacing, sectionGap } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';

const HEADER_HEIGHT_RATIO = 0.28;
const LOGO_SIZE = 52;
const ITEM_VERTICAL_PADDING = 20;

type TabKey = 'unread' | 'archive';

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  unread: boolean;
};

const READ_IDS_STORAGE_KEY_BASE = '@cut/notifications/readIds';

export default function NotificationsScreen() {
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const headerHeight = height * HEADER_HEIGHT_RATIO;
  const { session } = useAuth();
  const { data: appointments } = useAppointments(session?.user?.id);

  const [activeTab, setActiveTab] = useState<TabKey>('unread');
  const [readIds, setReadIds] = useState<string[]>([]);

  const storageKey = useMemo(
    () => (session?.user?.id ? `${READ_IDS_STORAGE_KEY_BASE}:${session.user.id}` : READ_IDS_STORAGE_KEY_BASE),
    [session?.user?.id]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!mounted || !raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setReadIds(parsed.filter((x): x is string => typeof x === 'string'));
        }
      } catch {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, [storageKey]);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(readIds));
      } catch {
        // ignore
      }
    })();
  }, [readIds, storageKey]);

  const items: NotificationItem[] = useMemo(() => {
    const now = Date.now();
    const list: NotificationItem[] = [];

    (appointments ?? []).forEach((a) => {
      const startDate = new Date(a.start_time);
      const startMs = startDate.getTime();
      const endMs = new Date(a.end_time).getTime();
      const minutesToStart = Math.round((startMs - now) / (60 * 1000));

      // Format date/time in Sarajevo (to match the rest of the app)
      const dateStr = format(toZonedTime(new Date(a.start_time), TZ_SARAJEVO), 'yyyy-MM-dd');
      const timeRange = `${formatTimeInSarajevo(new Date(a.start_time))} – ${formatTimeInSarajevo(new Date(a.end_time))}`;
      const who = barberName((a as AppointmentWithDetails).barbers);
      const what = serviceName((a as AppointmentWithDetails).services);

      let type: 'reserved' | 'canceled' | 'soon' | 'tomorrow' | 'missed' | 'completed' = 'reserved';
      if (a.status === 'canceled') type = 'canceled';
      else if (a.status === 'completed') type = 'completed';
      else if (endMs < now) type = 'missed';
      else if (minutesToStart >= 0 && minutesToStart <= 60) type = 'soon';
      else if (minutesToStart > 60 && minutesToStart <= 24 * 60) type = 'tomorrow';

      const id = `${type}:${a.id}`;
      const autoArchived = differenceInCalendarDays(new Date(), startDate) >= 5;
      const unread = !readIds.includes(id) && !autoArchived;

      const title =
        type === 'reserved'
          ? t('notifications.titleReserved')
          : type === 'canceled'
            ? t('notifications.titleCanceled')
            : type === 'soon'
              ? t('notifications.titleSoon')
              : type === 'tomorrow'
                ? t('notifications.titleTomorrow')
                : type === 'completed'
                  ? t('notifications.titleCompleted')
                  : t('notifications.titleMissed');

      const body =
        type === 'canceled'
          ? t('notifications.bodyCanceled', { date: formatDateInSarajevo(dateStr), time: formatTimeInSarajevo(new Date(a.start_time)), who })
          : t('notifications.bodyGeneric', { what, date: formatDateInSarajevo(dateStr), timeRange, who });

      list.push({ id, title, body, unread });
    });

    // Latest first
    list.sort((x, y) => (x.id < y.id ? 1 : -1));
    return list;
  }, [appointments, readIds, t]);

  const list = items.filter((it) => (activeTab === 'unread' ? it.unread : !it.unread));

  return (
    <View style={[styles.screen, { paddingBottom: insets.bottom }]}>
      <ImageBackground
        source={require('../../../../assets/notifications-header.png')}
        style={[styles.header, { width, height: headerHeight, paddingTop: insets.top }]}
        resizeMode="cover"
      >
        <View style={[StyleSheet.absoluteFill, styles.headerOverlay]} />
      </ImageBackground>

      <View style={[styles.tabsRow, { paddingLeft: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}>
        <TouchableOpacity onPress={() => setActiveTab('unread')} activeOpacity={0.8} style={styles.tab}>
          <Text
            variant="h2"
            color={activeTab === 'unread' ? 'text' : 'textMuted'}
            style={styles.tabLabel}
          >
            {t('notifications.tabUnread')}
          </Text>
          {activeTab === 'unread' && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setActiveTab('archive')} activeOpacity={0.8} style={styles.tab}>
          <Text
            variant="h2"
            color={activeTab === 'archive' ? 'text' : 'textMuted'}
            style={styles.tabLabel}
          >
            {t('notifications.tabArchive')}
          </Text>
          {activeTab === 'archive' && <View style={styles.tabUnderline} />}
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      <View style={[styles.content, { paddingHorizontal: spacing.lg + insets.left, paddingRight: spacing.lg + insets.right }]}>
        {list.length === 0 ? (
          <Text variant="body" color="textMuted" style={styles.empty}>
            {t('notifications.empty')}
          </Text>
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {list.map((item, index) => (
              <View key={item.id} style={styles.item}>
                {index > 0 && <View style={styles.separator} />}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    if (!item.unread) return;
                    setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
                  }}
                  style={[styles.itemRow, index > 0 && styles.itemRowWithSeparator]}
                >
                  <View style={styles.logoCircle}>
                    <Image
                      source={require('../../../../assets/notifications-logo.png')}
                      style={styles.logoImage}
                      resizeMode="contain"
                    />
                  </View>
                  <View style={styles.textBlock}>
                    <Text
                      style={[styles.itemTitle, item.unread && styles.itemTitleUnread]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text variant="body" color="listSubtext" style={styles.itemBody} numberOfLines={2}>
                      {item.body}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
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
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  tab: {
    paddingBottom: spacing.sm,
  },
  tabLabel: {
    fontSize: fontSizes['2xl'],
    fontWeight: fontWeights.bold,
  },
  tabUnderline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 4,
    backgroundColor: colors.gold,
  },
  divider: {
    height: 1,
    backgroundColor: colors.listSeparator,
    marginHorizontal: spacing.lg,
  },
  content: {
    flex: 1,
    paddingTop: sectionGap,
  },
  empty: {
    marginTop: spacing.lg,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  item: {
    paddingVertical: ITEM_VERTICAL_PADDING,
  },
  separator: {
    height: 1,
    backgroundColor: colors.listSeparator,
    marginBottom: ITEM_VERTICAL_PADDING,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemRowWithSeparator: {
    marginTop: 0,
  },
  logoCircle: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  logoText: {
    fontSize: fontSizes.lg,
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  logoImage: {
    width: LOGO_SIZE * 0.9,
    height: LOGO_SIZE * 0.9,
  },
  textBlock: {
    flex: 1,
  },
  itemTitle: {
    fontSize: fontSizes.base,
    fontWeight: fontWeights.semibold,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  itemTitleUnread: {
    fontWeight: fontWeights.bold,
    color: colors.text,
  },
  itemBody: {
    fontSize: fontSizes.sm,
    color: colors.listSubtext,
  },
});
