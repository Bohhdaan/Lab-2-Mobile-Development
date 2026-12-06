import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { cleanValue } from '../api/omdb';
import { colors, fonts, radius } from '../theme';

export default function Poster({ uri = null, title = null, style = null, iconSize = 36 }) {
  const [failed, setFailed] = useState(false);
  const source = cleanValue(uri);

  if (!source || failed) {
    return (
      <View style={[styles.base, styles.placeholder, style]}>
        <Ionicons name="film-outline" size={iconSize} color={colors.textFaint} />
        {title ? (
          <Text style={styles.placeholderTitle} numberOfLines={3}>
            {title}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <Image
      source={{ uri: source }}
      style={[styles.base, style]}
      resizeMode="cover"
      onError={() => setFailed(true)}
    />
  );
}

Poster.propTypes = {
  uri: PropTypes.string,
  title: PropTypes.string,
  style: PropTypes.oneOfType([PropTypes.object, PropTypes.array, PropTypes.number]),
  iconSize: PropTypes.number,
};

const styles = StyleSheet.create({
  base: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceLight,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  placeholderTitle: {
    marginTop: 10,
    color: colors.textMuted,
    fontFamily: fonts.display,
    fontSize: 13,
    textAlign: 'center',
  },
});
