import React, { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import { colors, spacing, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useThemeStyles } from '../contexts/ThemeContext';

type Props = {
  /** Number of skeleton cards to render (default 3). */
  count?: number;
};

/**
 * Reusable list skeleton shown while a screen loads its data for the first
 * time.  Renders placeholder "cards" (icon circle, title/subtitle bars,
 * body lines and an action bar) resembling common list content, so screens
 * can keep their header/chrome visible instead of flashing a full-screen
 * spinner.
 */
const SkeletonLoader: React.FC<Props> = ({ count = 3 }) => {
  const { colors, styles } = useThemeStyles(createStyles);
  const opacity = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 750, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.2, duration: 750, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.card}>
          <Animated.View style={{ opacity }}>
            <View style={styles.headerRow}>
              <View style={styles.iconCircle} />
              <View style={{ flex: 1 }}>
                <View style={[styles.bar, styles.titleBar]} />
                <View style={[styles.bar, styles.subtitleBar]} />
              </View>
            </View>
            <View style={[styles.bar, styles.lineBar]} />
            <View style={[styles.bar, styles.shortLineBar]} />
            <View style={styles.actionBar} />
          </Animated.View>
        </View>
      ))}
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.greyLight,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: colors.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    marginRight: spacing.md,
  },
  bar: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
  },
  titleBar: {
    width: '60%',
    height: 14,
    marginBottom: spacing.sm,
  },
  subtitleBar: {
    width: '40%',
    height: 11,
  },
  lineBar: {
    width: '80%',
    height: 12,
    marginTop: spacing.mdPlus,
  },
  shortLineBar: {
    width: '55%',
    height: 12,
    marginTop: spacing.sm,
  },
  actionBar: {
    width: '100%',
    height: 40,
    borderRadius: radius.md,
    marginTop: spacing.lg,
    backgroundColor: colors.surface,
  },
});

export default SkeletonLoader;