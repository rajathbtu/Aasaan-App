import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing } from '../theme';
import type { BasePalette } from '../theme/palette';
import { useTheme } from '../contexts/ThemeContext';

/** Darkens a #rrggbb string by `amount`; returns null when unparseable. */
const darkenColor = (color: string, amount = 0.14): string | null => {
  const hex = (color || '').replace('#', '');
  if (!/^[\\da-f]{6}$/i.test(hex)) return null;

  const channels = [0, 2, 4].map((offset) =>
    Math.round(parseInt(hex.slice(offset, offset + 2), 16) * (1 - amount))
      .toString(16).padStart(2, '0'));
  return `#${channels.join('')}`;
};

interface ActionButtonProps {
  buttonTitle: string;
  buttonIcon?: React.ComponentProps<typeof Ionicons>['name'];
  /** Arbitrary leading node (e.g. a registry SVG icon); wins over `buttonIcon`. */
  leading?: React.ReactNode;
  buttonSubTitle?: string;
  showRightArrow?: boolean;
  buttonTitleColor?: string;
  buttonSubtitleColor?: string;
  backgroundColor?: string;
  /** Horizontal brand gradient rendered instead of the solid fill. */
  gradientColors?: readonly [string, string, ...string[]];
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  /**
   * Optional content rendered after the title — used for trailing badges such
   * as an unread count. Mutually exclusive with `showRightArrow`.
   */
  trailing?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Touchable-level style (margins that sit outside the visual fill). */
  touchableStyle?: StyleProp<ViewStyle>;
  /** Label style override on top of the default title. */
  textStyle?: StyleProp<TextStyle>;
  /** Applied to the fill when inactive (defaults to the 0.55 opacity dim). */
  disabledStyle?: StyleProp<ViewStyle>;
  /** Title line clamping; defaults to 1 like the solid button always did. */
  titleNumberOfLines?: number;
  /** Touch feedback (defaults 0.8). */
  activeOpacity?: number;
}

/**
 * Shared action button. One component owns the touchable, icon/title/trailing
 * layout and the loading/disabled behaviour; screens pass their design
 * parameters (solid or gradient fill, icons, geometry overrides) instead of
 * re-implementing the button inline.
 */
const ActionButton: React.FC<ActionButtonProps> = ({
  buttonTitle,
  buttonIcon,
  leading,
  buttonSubTitle,
  showRightArrow = false,
  buttonTitleColor,
  buttonSubtitleColor,
  backgroundColor,
  gradientColors,
  onPress,
  disabled = false,
  loading = false,
  fullWidth = false,
  trailing,
  style,
  touchableStyle,
  textStyle,
  disabledStyle,
  titleNumberOfLines,
  activeOpacity = 0.8,
}) => {
  const { base: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  const isInactive = disabled || loading;

  /* Themed defaults — explicitly passed colors keep working unchanged. */
  const titleColor = buttonTitleColor ?? C.dark;
  const subtitleColor = buttonSubtitleColor ?? C.grey;
  const bg = backgroundColor ?? C.white;
  const borderColor = darkenColor(bg) ?? C.greyBorder;

  const iconNode = leading ?? (buttonIcon ? (
    <Ionicons name={buttonIcon} size={18} color={titleColor} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
  ) : null);
  const label = (
    <View style={styles.textContainer}>
      <Text
        numberOfLines={titleNumberOfLines ?? 1}
        style={[styles.title, { color: titleColor }, textStyle]}
      >
        {buttonTitle}
      </Text>
      {buttonSubTitle ? (
        <Text numberOfLines={2} style={[styles.subtitle, { color: subtitleColor }]}>
          {buttonSubTitle}
        </Text>
      ) : null}
    </View>
  );
  const arrowNode = showRightArrow ? (
    <Ionicons name="chevron-forward" size={16} color={titleColor} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
  ) : null;

  if (gradientColors) {
    return (
      <TouchableOpacity
        style={touchableStyle}
        onPress={onPress}
        disabled={isInactive}
        activeOpacity={activeOpacity}
        accessibilityRole="button"
        accessibilityState={{ disabled: isInactive, busy: loading }}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={[
            styles.gradientButton,
            fullWidth && styles.fullWidth,
            style,
            disabled && (disabledStyle ?? styles.inactive),
          ]}
        >
          {loading ? (
            <ActivityIndicator color={titleColor} />
          ) : (
            <>
              {iconNode}
              {label}
              {trailing ?? arrowNode}
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: bg, borderColor },
        fullWidth && styles.fullWidth,
        isInactive && styles.inactive,
        style,
      ]}
      onPress={onPress}
      disabled={isInactive}
      activeOpacity={activeOpacity}
      accessibilityRole="button"
      accessibilityState={{ disabled: isInactive, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={titleColor} />
      ) : iconNode}
      {label}
      {showRightArrow ? arrowNode : null}
      {trailing}
    </TouchableOpacity>
  );
};

const makeStyles = (C: BasePalette) => StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    alignSelf: 'flex-start',
    minWidth: 0,
    shadowColor: C.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 2,
  },
  /** Row fill for the gradient variant — chrome comes from the caller style. */
  gradientButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  fullWidth: {
    alignSelf: 'stretch',
    width: '100%',
  },
  inactive: {
    opacity: 0.55,
  },
  textContainer: {
    flexShrink: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
  },
  subtitle: {
    fontSize: 11,
    marginTop: 3,
  },
});

export default ActionButton;
