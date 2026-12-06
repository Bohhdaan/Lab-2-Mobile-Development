import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radius, spacing } from '../theme';

export default function StateMessage({
  icon = 'film-outline',
  title = null,
  message = null,
  loading = false,
  tone = 'default',
  actionLabel = null,
  onAction = null,
  children = null,
}) {
  const iconColor = tone === 'error' ? colors.danger : colors.accent;

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} />
      ) : (
        <View style={[styles.iconCircle, tone === 'error' && styles.iconCircleError]}>
          <Ionicons name={icon} size={34} color={iconColor} />
        </View>
      )}
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <Ionicons name="refresh" size={16} color={colors.background} />
          <Text style={styles.buttonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
      {children}
    </View>
  );
}

StateMessage.propTypes = {
  icon: PropTypes.string,
  title: PropTypes.string,
  message: PropTypes.string,
  loading: PropTypes.bool,
  tone: PropTypes.oneOf(['default', 'error']),
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
  children: PropTypes.node,
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl * 1.5,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  iconCircleError: {
    backgroundColor: 'rgba(255, 107, 107, 0.12)',
  },
  title: {
    marginTop: spacing.lg,
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 21,
    textAlign: 'center',
  },
  message: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 320,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: colors.background,
    fontWeight: '700',
    fontSize: 14,
  },
});
