import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import SvgIcon from '../assets/icons';
import { useTheme } from '../contexts/ThemeContext';
import { useI18n } from '../i18n';
import { consumerFonts } from '../theme';
import type { ConsumerPalette } from '../theme/palette';

type BoostBannerProps = {
  onPress: () => void;
  /** Handoff-canvas scale (windowWidth / canvas width) for the rocket artwork. */
  scale: number;
  /** Outer margins / radius — the banner chrome itself is owned here. */
  style?: StyleProp<ViewStyle>;
};

/**
 * Mint gradient banner with the approved rocket artwork, shared by the
 * request-created success screen and the request-details screen so the
 * Boost offer renders (and changes) in exactly one place.
 */
const BoostBanner: React.FC<BoostBannerProps> = ({ onPress, scale, style }) => {
  const { consumer: C } = useTheme();
  const { t } = useI18n();
  const styles = useMemo(() => makeStyles(C), [C]);

  return (
    <LinearGradient
      colors={[C.heroMintStart, C.heroMintMid]}
      start={{ x: 0, y: 0.5 }}
      end={{ x: 1, y: 0.5 }}
      style={[styles.banner, style]}
    >
      <Image
        source={require('../assets/illustrations/boost_rocket_illustration.png')}
        style={[styles.rocket, { width: 225 * scale, height: 165 * scale }]}
        contentFit="contain"
        cachePolicy="memory-disk"
      />
      <View style={styles.copy}>
        <Text style={styles.title}>{t('createRequest.created.boostTitle')}</Text>
        <Text style={styles.subtitle} numberOfLines={2} ellipsizeMode="tail">
          {t('createRequest.created.boostSubtitle')}
        </Text>
        <TouchableOpacity style={styles.cta} onPress={onPress} activeOpacity={0.7}>
          <SvgIcon name="bolt" size={14} color={C.primary} style={{ marginRight: 6 }} />
          <Text style={styles.ctaTitle} numberOfLines={1} ellipsizeMode="tail">
            {t('createRequest.created.boostButton')}
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const makeStyles = (C: ConsumerPalette) => StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    // 8%-alpha brand-green hairline: kept literal — translucent tint has no token.
    borderColor: 'rgba(10,158,99,0.08)',
  },
  rocket: {
    alignSelf: 'flex-end',
    flexShrink: 0,
  },
  copy: {
    flex: 1,
    minWidth: 0,
    borderLeftWidth: 1.5,
    borderLeftColor: C.heroMintEnd,
    paddingLeft: 12,
    paddingVertical: 12,
  },
  title: {
    fontSize: 15,
    fontFamily: consumerFonts.bold,
    color: C.primaryDark,
    marginBottom: 3,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: consumerFonts.regular,
    color: C.muted,
    lineHeight: 16,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    // Was rgba(255,255,255,0.72): see requestCard note.
    backgroundColor: C.white,
    borderWidth: 2,
    borderColor: C.deepGreen,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 9,
  },
  ctaTitle: {
    fontSize: 12.5,
    fontFamily: consumerFonts.bold,
    color: C.primaryDark,
  },
});

export default BoostBanner;
