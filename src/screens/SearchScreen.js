import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import PropTypes from 'prop-types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from '../components/SearchBar';
import MovieCard from '../components/MovieCard';
import StateMessage from '../components/StateMessage';
import { isMockMode, PAGE_SIZE, searchMovies } from '../api/omdb';
import { colors, fonts, radius, spacing } from '../theme';

const SUGGESTIONS = ['Star Wars', 'Batman', 'Inception', 'Interstellar', 'Star Trek'];
const H_PADDING = spacing.lg;
const GAP = spacing.md;

function uniqueById(movies) {
  const seen = new Set();
  return movies.filter((movie) => {
    if (seen.has(movie.imdbID)) {
      return false;
    }
    seen.add(movie.imdbID);
    return true;
  });
}

export default function SearchScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [query, setQuery] = useState('');
  const [searchedQuery, setSearchedQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(null);
  const requestId = useRef(0);

  const columns = width >= 900 ? 5 : width >= 700 ? 4 : width >= 480 ? 3 : 2;
  const cardWidth = Math.floor((width - H_PADDING * 2 - GAP * (columns - 1)) / columns);
  const hasMore = status === 'success' && page * PAGE_SIZE < total;

  const runSearch = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }
    Keyboard.dismiss();
    const id = ++requestId.current;
    setQuery(text);
    setSearchedQuery(trimmed);
    setStatus('loading');
    setError(null);
    setMovies([]);
    setTotal(0);
    setPage(1);
    setLoadingMore(false);
    setLoadMoreError(null);

    try {
      const result = await searchMovies(trimmed, 1);
      if (id !== requestId.current) {
        return;
      }
      setMovies(uniqueById(result.movies));
      setTotal(result.total);
      setStatus('success');
    } catch (e) {
      if (id !== requestId.current) {
        return;
      }
      setError(e.message);
      setStatus('error');
    }
  };

  const loadMore = async () => {
    if (!hasMore || loadingMore) {
      return;
    }
    const id = requestId.current;
    const nextPage = page + 1;
    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const result = await searchMovies(searchedQuery, nextPage);
      if (id !== requestId.current) {
        return;
      }
      setMovies((prev) => uniqueById([...prev, ...result.movies]));
      setPage(nextPage);
    } catch (e) {
      if (id === requestId.current) {
        setLoadMoreError(e.message);
      }
    } finally {
      if (id === requestId.current) {
        setLoadingMore(false);
      }
    }
  };

  const clearSearch = () => {
    requestId.current += 1;
    setQuery('');
    setSearchedQuery('');
    setMovies([]);
    setTotal(0);
    setPage(1);
    setStatus('idle');
    setError(null);
    setLoadingMore(false);
    setLoadMoreError(null);
  };

  const openMovie = (movie) => {
    navigation.navigate('MovieDetails', {
      imdbID: movie.imdbID,
      title: movie.Title,
      poster: movie.Poster,
    });
  };

  const renderEmpty = () => {
    if (status === 'loading') {
      return <StateMessage loading title="Searching..." message={`Looking for “${searchedQuery}”`} />;
    }
    if (status === 'error') {
      return (
        <StateMessage
          icon="cloud-offline-outline"
          tone="error"
          title="Something went wrong"
          message={error}
          actionLabel="Try again"
          onAction={() => runSearch(searchedQuery)}
        />
      );
    }
    if (status === 'success') {
      return (
        <StateMessage
          icon="sad-outline"
          title="No movies found"
          message={`We couldn't find anything for “${searchedQuery}”. Check the spelling or try another title.`}
        />
      );
    }
    return (
      <StateMessage
        icon="sparkles-outline"
        title="Discover your next favourite film"
        message="Search millions of movies and series by title. Try one of these:"
      >
        <View style={styles.chips}>
          {SUGGESTIONS.map((item) => (
            <Pressable
              key={item}
              onPress={() => runSearch(item)}
              style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
            >
              <Text style={styles.chipText}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </StateMessage>
    );
  };

  const renderHeader = () => {
    if (status !== 'success' || movies.length === 0) {
      return null;
    }
    return (
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle} numberOfLines={1}>
          Results for “{searchedQuery}”
        </Text>
        <Text style={styles.resultsCount}>
          {movies.length} of {total}
        </Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (status !== 'success' || movies.length === 0) {
      return null;
    }
    if (loadingMore) {
      return (
        <View style={styles.footer}>
          <ActivityIndicator color={colors.accent} />
        </View>
      );
    }
    if (hasMore) {
      return (
        <View style={styles.footer}>
          {loadMoreError ? <Text style={styles.footerError}>{loadMoreError}</Text> : null}
          <Pressable
            onPress={loadMore}
            style={({ pressed }) => [styles.loadMore, pressed && styles.chipPressed]}
          >
            <Text style={styles.loadMoreText}>
              {loadMoreError ? 'Retry' : 'Load more'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={colors.accent} />
          </Pressable>
          <Text style={styles.footerNote}>
            Showing {movies.length} of {total} results
          </Text>
        </View>
      );
    }
    return (
      <View style={styles.footer}>
        <Text style={styles.footerNote}>You've reached the end · {movies.length} {movies.length === 1 ? 'title' : 'titles'}</Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <Ionicons name="film" size={20} color={colors.background} />
          </View>
          <Text style={styles.brand}>
            Cine<Text style={styles.brandAccent}>Scope</Text>
          </Text>
        </View>
        <Text style={styles.tagline}>Find any movie, series or episode in seconds.</Text>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={() => runSearch(query)}
          onClear={clearSearch}
        />
        {isMockMode ? (
          <View style={styles.demoBanner}>
            <Ionicons name="information-circle-outline" size={15} color={colors.accent} />
            <Text style={styles.demoText}>
              Demo mode: add your OMDb API key in src/config.js for live results.
            </Text>
          </View>
        ) : null}
      </View>

      <FlatList
        key={columns}
        data={movies}
        numColumns={columns}
        keyExtractor={(item) => item.imdbID}
        renderItem={({ item }) => <MovieCard movie={item} width={cardWidth} onPress={openMovie} />}
        columnWrapperStyle={columns > 1 ? styles.columns : undefined}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

SearchScreen.propTypes = {
  navigation: PropTypes.shape({
    navigate: PropTypes.func.isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: H_PADDING,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  brand: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  brandAccent: {
    color: colors.accent,
  },
  tagline: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    color: colors.textMuted,
    fontSize: 14,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
  },
  demoText: {
    flex: 1,
    color: colors.accent,
    fontSize: 12,
  },
  list: {
    flexGrow: 1,
    paddingHorizontal: H_PADDING,
    paddingTop: spacing.lg,
  },
  columns: {
    gap: GAP,
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  resultsTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 19,
  },
  resultsCount: {
    color: colors.textMuted,
    fontSize: 13,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipPressed: {
    opacity: 0.7,
  },
  chipText: {
    color: colors.text,
    fontSize: 13,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  footerError: {
    marginBottom: spacing.sm,
    color: colors.danger,
    fontSize: 13,
    textAlign: 'center',
  },
  loadMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  loadMoreText: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 14,
  },
  footerNote: {
    marginTop: spacing.sm,
    color: colors.textFaint,
    fontSize: 12,
  },
});
