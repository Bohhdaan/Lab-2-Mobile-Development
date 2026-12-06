import { Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import Poster from './Poster';
import { colors, radius, spacing } from '../theme';

const TYPE_ICONS = {
  movie: 'film',
  series: 'tv',
  episode: 'albums',
  game: 'game-controller',
};

export default function MovieCard({ movie, width, onPress }) {
  const type = movie.Type ? movie.Type.toLowerCase() : null;

  return (
    <Pressable
      onPress={() => onPress(movie)}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${movie.Title}, ${movie.Year}`}
    >
      <View>
        <Poster uri={movie.Poster} title={movie.Title} />
        {type ? (
          <View style={styles.badge}>
            <Ionicons name={TYPE_ICONS[type] || 'film'} size={11} color={colors.accent} />
            <Text style={styles.badgeText}>{type}</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {movie.Title}
      </Text>
      <View style={styles.meta}>
        <Ionicons name="calendar-outline" size={12} color={colors.textMuted} />
        <Text style={styles.year}>{movie.Year || 'Unknown year'}</Text>
      </View>
    </Pressable>
  );
}

MovieCard.propTypes = {
  movie: PropTypes.shape({
    imdbID: PropTypes.string.isRequired,
    Title: PropTypes.string.isRequired,
    Year: PropTypes.string,
    Type: PropTypes.string,
    Poster: PropTypes.string,
  }).isRequired,
  width: PropTypes.number.isRequired,
  onPress: PropTypes.func.isRequired,
};

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.xl,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.overlay,
  },
  badgeText: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: {
    marginTop: spacing.sm,
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  year: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
