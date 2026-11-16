import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { spacing, radius } from '../theme';
import type { BasePalette } from '../theme/palette';
import { useTheme } from '../contexts/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface BottomCTAProps {
  isSticky?: boolean;
  noteText?: string;
  buttonText: string;
  onPress: () => void;
  isLoading?: boolean;
  isDisabled?: boolean;
  showArrow?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  buttonStyle?: StyleProp<ViewStyle>;
  /** Solid fill override; defaults to the theme primary. Ignored when `gradientColors` is set. */
  backgroundColor?: string;
  /** Horizontal brand gradient rendered instead of a solid fill. */
  gradientColors?: readonly [string, string, ...string[]];
  /** Icon rendered before the label (already tinted by the caller). */
  leadingIcon?: React.ReactNode;
  /** Icon rendered after the label (replaces `showArrow` when provided). */
  trailingIcon?: React.ReactNode;
  /** Label style override on top of the default button text. */
  textStyle?: StyleProp<TextStyle>;
  /** Applied to the fill when `isDisabled` — e.g. a plain opacity dim. When
   *  omitted, the solid fill falls back to the grey disabled background. */
  disabledStyle?: StyleProp<ViewStyle>;
  /** Drops the white footer chrome (bg/border/paddings) so screens that own
   *  their own footer spacing can supply it via `containerStyle`. */
  transparentFooter?: boolean;
  /** Touch feedback (defaults 0.8). */
  activeOpacity?: number;
}

/**
 * Shared bottom call-to-action. One component owns the touchable, the
 * loading/disabled behaviour and the safe-area footer chrome; screens pass
 * their design parameters (solid or gradient fill, leading/trailing icons,
 * geometry overrides) instead of re-implementing the button inline.
 */
const BottomCTA: React.FC<BottomCTAProps> = ({
  isSticky = true,
  noteText,
  buttonText,
  onPress,
  isLoading = false,
  isDisabled = false,
  showArrow = false,
  containerStyle,
  buttonStyle,
  backgroundColor,
  gradientColors,
  leadingIcon,
  trailingIcon,
  textStyle,
  disabledStyle,
  transparentFooter = false,
  activeOpacity = 0.8,
}) => {
  const { base: C } = useTheme();
  const styles = useMemo(() => makeStyles(C), [C]);
  const insets = useSafeAreaInsets();
  const arrowAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (showArrow) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(arrowAnimation, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(arrowAnimation, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      arrowAnimation.stopAnimation();
    }
  }, [showArrow]);

  const arrowTranslate = arrowAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 10],
  });

  const containerStyles = [
    styles.container,
    isSticky && styles.sticky,
    !transparentFooter && { paddingBottom: insets.bottom || spacing.lg },
    transparentFooter && styles.transparent,
    containerStyle,
  ];

  const content = isLoading ? (
    <ActivityIndicator color={C.onPrimary} />
  ) : (
    <>
      {leadingIcon}
      <Text style={[styles.buttonText, textStyle]}>{buttonText}</Text>
      {trailingIcon ?? (showArrow ? (
        <Animated.View style={{ transform: [{ translateX: arrowTranslate }] }}>
          <Ionicons name="arrow-forward" size={16} color={C.onPrimary} style={{ marginLeft: 8 }} />
        </Animated.View>
      ) : null)}
    </>
  );

  if (gradientColors) {
    return (
      <View style={containerStyles}>
        {noteText ? <Text style={styles.noteText}>{noteText}</Text> : null}
        <TouchableOpacity
          disabled={isDisabled || isLoading}
          onPress={onPress}
          activeOpacity={activeOpacity}
        >
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[styles.gradientButton, buttonStyle, isDisabled && disabledStyle]}
          >
            {content}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={containerStyles}>
      {noteText ? <Text style={styles.noteText}>{noteText}</Text> : null}
      <TouchableOpacity
        disabled={isDisabled || isLoading}
        onPress={onPress}
        style={[
          styles.button,
          {
            backgroundColor:
              isDisabled && !disabledStyle ? C.greyBorder : backgroundColor ?? C.primary,
            opacity: isLoading ? 0.65 : 1,
          },
          buttonStyle,
          isDisabled && disabledStyle,
        ]}
        activeOpacity={activeOpacity}
      >
        {content}
      </TouchableOpacity>
    </View>
  );
};

const makeStyles = (C: BasePalette) => StyleSheet.create({
  container: {
    padding: spacing.lg,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.greyLight,
    marginBottom: spacing.md,
  },
  sticky: {
    position: 'relative',
    left: 0,
    right: 0,
    bottom: 0,
  },
  transparent: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    paddingVertical: 0,
    paddingHorizontal: 0,
    marginBottom: 0,
  },
  noteText: {
    marginBottom: spacing.md,
    textAlign: 'center',
    fontSize: 12,
    color: C.grey,
  },
  button: {
    height: 48,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** Row fill for the gradient variant — children flow [leading] [label] [trailing]. */
  gradientButton: {
    height: 48,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: C.onPrimary,
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
});

export default BottomCTA;
