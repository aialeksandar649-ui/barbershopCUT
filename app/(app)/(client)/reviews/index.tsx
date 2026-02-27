import { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocale } from '../../../../src/contexts/LocaleContext';
import { useReviews, submitReview, type ReviewRow } from '../../../../src/hooks';
import { Text, Button, Input } from '../../../../src/components/ui';
import { colors } from '../../../../src/theme/colors';
import { spacing } from '../../../../src/theme/spacing';
import { fontSizes, fontWeights } from '../../../../src/theme/typography';

function StarRating({ value, editable, onSelect }: { value: number; editable?: boolean; onSelect?: (n: number) => void }) {
  return (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((i) => (
        <TouchableOpacity
          key={i}
          onPress={() => editable && onSelect?.(i)}
          disabled={!editable}
          style={styles.starTouch}
          activeOpacity={0.7}
        >
          <Ionicons name={i <= value ? 'star' : 'star-outline'} size={28} color={colors.gold} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

function ReviewCard({ review }: { review: ReviewRow }) {
  return (
    <View style={styles.reviewCard}>
      <StarRating value={review.rating} />
      <Text variant="body" color="text" style={styles.reviewBody}>
        {review.body}
      </Text>
      <Text variant="caption" color="textMuted" style={styles.reviewAuthor}>
        — {review.author_name}
      </Text>
    </View>
  );
}

export default function ReviewsScreen() {
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { data: reviews, loading, refetch } = useReviews();
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    const trimmedName = name.trim();
    const trimmedBody = body.trim();
    if (!trimmedName || !trimmedBody) return;
    setSubmitting(true);
    const { error: err } = await submitReview({ author_name: trimmedName, rating, body: trimmedBody });
    setSubmitting(false);
    if (err) {
      setError(err.message);
      return;
    }
    setSuccess(true);
    setName('');
    setBody('');
    setRating(5);
    refetch();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text variant="label" color="textSecondary" style={styles.totalCount}>
        {t('reviewsPage.totalReviews')}: {reviews.length}
      </Text>
      {/* Lista recenzija */}
      {loading ? (
        <Text variant="body" color="textMuted" style={styles.loading}>
          {t('common.loading')}
        </Text>
      ) : reviews.length === 0 ? (
        <Text variant="body" color="textMuted" style={styles.noReviews}>
          {t('reviewsPage.noReviews')}
        </Text>
      ) : (
        <View style={styles.list}>
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </View>
      )}

      {/* Forma: Napiši recenziju */}
      <Text variant="h2" color="text" style={styles.formTitle}>
        {t('reviewsPage.writeReview')}
      </Text>
      <View style={styles.form}>
        <Input
          label={t('reviewsPage.yourName')}
          value={name}
          onChangeText={setName}
          placeholder={t('reviewsPage.placeholderName')}
        />
        <Text variant="label" color="textSecondary" style={styles.ratingLabel}>
          {t('reviewsPage.ratingLabel')}
        </Text>
        <StarRating value={rating} editable onSelect={setRating} />
        <Input
          label={t('reviewsPage.yourReview')}
          value={body}
          onChangeText={setBody}
          placeholder={t('reviewsPage.placeholderBody')}
          multiline
          numberOfLines={4}
          large
        />
        {error ? (
          <Text variant="caption" color="error" style={styles.formError}>
            {error}
          </Text>
        ) : null}
        {success ? (
          <Text variant="caption" color="text" style={styles.formSuccess}>
            {t('reviewsPage.reviewSuccess')}
          </Text>
        ) : null}
        <Button
          title={t('reviewsPage.submitReview')}
          onPress={handleSubmit}
          loading={submitting}
          disabled={!name.trim() || !body.trim()}
          style={styles.submitBtn}
        />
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
    padding: spacing.lg,
  },
  totalCount: {
    marginBottom: spacing.md,
    fontSize: fontSizes.sm,
  },
  loading: {
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  noReviews: {
    textAlign: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  list: {
    marginBottom: spacing.xl,
  },
  reviewCard: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.listSeparator,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: spacing.sm,
  },
  starTouch: {
    padding: 2,
  },
  reviewBody: {
    lineHeight: 22,
    marginBottom: spacing.xs,
  },
  reviewAuthor: {
    fontStyle: 'italic',
  },
  formTitle: {
    fontSize: fontSizes.xl,
    fontWeight: fontWeights.bold,
    marginBottom: spacing.md,
  },
  form: {
    marginBottom: spacing.lg,
  },
  ratingLabel: {
    marginBottom: spacing.xs,
  },
  formError: {
    marginBottom: spacing.sm,
  },
  formSuccess: {
    marginBottom: spacing.sm,
    color: colors.gold,
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
});
