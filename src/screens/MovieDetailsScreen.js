import { useCallback, useEffect, useState } from 'react';
import {
  ImageBackground,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import PropTypes from 'prop-types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Poster from '../components/Poster';
import StateMessage from '../components/StateMessage';
import { cleanValue, getMovieDetails } from '../api/omdb';
import { colors, fonts, radius, spacing } from '../theme';

const INFO_FIELDS = [
  { key: 'Director', label: 'Director', icon: 'videocam-outline' },
  { key: 'Writer', label: 'Writer', icon: 'create-outline' },
  { key: 'Actors', label: 'Cast', icon: 'people-outline' },
  { key: 'Released', label: 'Released', icon: 'calendar-outline' },
  { key: 'Runtime', label: 'Runtime', icon: 'time-outline' },
  { key: 'Language', label: 'Language', icon: 'language-outline' },
  { key: 'Country', label: 'Country', icon: 'earth-outline' },
  { key: 'totalSeasons', label: 'Seasons', icon: 'layers-outline' },
  { key: 'Awards', label: 'Awards', icon: 'trophy-outline' },
  { key: 'BoxOffice', label: 'Box office', icon: 'cash-outline' },
  { key: 'Production', label: 'Production', icon: 'business-outline' },
  { key: 'DVD', label: 'DVD release', icon: 'disc-outline' },
];

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={colors.accent} style={styles.infoIcon} />
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

InfoRow.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
};

export default function MovieDetailsScreen({ route }) {
  const { imdbID, title, poster } = route.params;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setMovie(await getMovieDetails(imdbID));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [imdbID]);

  useEffect(() => {
    load();
  }, [load]);

  const posterWidth = Math.min(Math.round(width * 0.36), 190);
  const posterUri = cleanValue(movie?.Poster) || cleanValue(poster);
  const meta = movie
    ? [movie.Year, movie.Rated, movie.Runtime].map(cleanValue).filter(Boolean)
    : [];
  const genres = cleanValue(movie?.Genre)?.split(',').map((g) => g.trim()) || [];
  const rating = cleanValue(movie?.imdbRating);
  const votes = cleanValue(movie?.imdbVotes);
  const metascore = cleanValue(movie?.Metascore);
  const otherRatings = (movie?.Ratings || []).filter(
    (r) => r.Source !== 'Internet Movie Database' && r.Source !== 'Metacritic'
  );
  const plot = cleanValue(movie?.Plot);
  const website = cleanValue(movie?.Website);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}
      showsVerticalScrollIndicator={false}
    >
      <ImageBackground
        source={posterUri ? { uri: posterUri } : undefined}
        blurRadius={25}
        style={styles.hero}
      >
        <View style={styles.heroOverlay} />
        <View style={styles.heroContent}>
          <View style={[styles.posterShadow, { width: posterWidth }]}>
            <Poster uri={posterUri} title={title} iconSize={44} />
          </View>
          <View style={styles.heroText}>
            <Text style={styles.title}>{cleanValue(movie?.Title) || title}</Text>
            {meta.length > 0 ? <Text style={styles.meta}>{meta.join('  ·  ')}</Text> : null}
            {cleanValue(movie?.Type) ? (
              <View style={styles.typeBadge}>
                <Text style={styles.typeText}>{movie.Type}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </ImageBackground>

      {loading ? <StateMessage loading title="Loading details..." /> : null}

      {!loading && error ? (
        <StateMessage
          icon="alert-circle-outline"
          tone="error"
          title="Couldn't load this title"
          message={error}
          actionLabel="Try again"
          onAction={load}
        />
      ) : null}

      {!loading && movie ? (
        <View style={styles.body}>
          {genres.length > 0 ? (
            <View style={styles.genres}>
              {genres.map((genre) => (
                <View key={genre} style={styles.genre}>
                  <Text style={styles.genreText}>{genre}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.ratings}>
            <View style={styles.ratingMain}>
              <Ionicons name="star" size={26} color={colors.accent} />
              <View>
                {rating ? (
                  <Text style={styles.ratingValue}>
                    {rating}
                    <Text style={styles.ratingScale}> / 10</Text>
                  </Text>
                ) : (
                  <Text style={styles.sideValue}>No rating yet</Text>
                )}
                <Text style={styles.ratingLabel}>
                  IMDb{votes ? ` · ${votes} votes` : ''}
                </Text>
              </View>
            </View>
            {metascore ? (
              <View style={styles.ratingSide}>
                <Text style={styles.sideValue}>{metascore}</Text>
                <Text style={styles.ratingLabel}>Metascore</Text>
              </View>
            ) : null}
            {otherRatings.map((r) => (
              <View key={r.Source} style={styles.ratingSide}>
                <Text style={styles.sideValue}>{r.Value}</Text>
                <Text style={styles.ratingLabel} numberOfLines={1}>
                  {r.Source === 'Rotten Tomatoes' ? 'Tomatometer' : r.Source}
                </Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Storyline</Text>
          <Text style={styles.plot}>{plot || 'No plot description is available for this title.'}</Text>

          <Text style={styles.sectionTitle}>Details</Text>
          <View style={styles.infoCard}>
            {INFO_FIELDS.map((field) => {
              const value = cleanValue(movie[field.key]);
              return value ? (
                <InfoRow key={field.key} icon={field.icon} label={field.label} value={value} />
              ) : null;
            })}
          </View>

          <View style={styles.links}>
            <Pressable
              onPress={() => Linking.openURL(`https://www.imdb.com/title/${imdbID}/`)}
              style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
            >
              <Ionicons name="open-outline" size={16} color={colors.background} />
              <Text style={styles.linkText}>View on IMDb</Text>
            </Pressable>
            {website ? (
              <Pressable
                onPress={() => Linking.openURL(website)}
                style={({ pressed }) => [styles.linkButtonGhost, pressed && styles.pressed]}
              >
                <Ionicons name="globe-outline" size={16} color={colors.accent} />
                <Text style={styles.linkTextGhost}>Website</Text>
              </Pressable>
            ) : null}
          </View>
          <Text style={styles.imdbId}>IMDb ID: {imdbID}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

MovieDetailsScreen.propTypes = {
  route: PropTypes.shape({
    params: PropTypes.shape({
      imdbID: PropTypes.string.isRequired,
      title: PropTypes.string,
      poster: PropTypes.string,
    }).isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    backgroundColor: colors.surface,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.lg,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  posterShadow: {
    borderRadius: radius.md,
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  heroText: {
    flex: 1,
    paddingBottom: spacing.xs,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30,
  },
  meta: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: 13,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  typeText: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  genres: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  genre: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  genreText: {
    color: colors.text,
    fontSize: 12,
  },
  ratings: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  ratingMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginRight: 'auto',
  },
  ratingValue: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  ratingScale: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  ratingLabel: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  ratingSide: {
    alignItems: 'center',
  },
  sideValue: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  sectionTitle: {
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 20,
  },
  plot: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
  },
  infoCard: {
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  infoIcon: {
    marginTop: 2,
    marginRight: spacing.md,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    color: colors.textFaint,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  infoValue: {
    marginTop: 3,
    color: colors.text,
    fontSize: 15,
    lineHeight: 21,
  },
  links: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  linkText: {
    color: colors.background,
    fontWeight: '700',
  },
  linkButtonGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  linkTextGhost: {
    color: colors.accent,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
  imdbId: {
    marginTop: spacing.lg,
    color: colors.textFaint,
    fontSize: 12,
  },
});
