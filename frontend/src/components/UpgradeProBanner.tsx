import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { spacing } from '../theme';
import { useTheme } from '../contexts/ThemeContext';
import type { BasePalette, ProfilePalette } from '../theme/palette';
import { useI18n } from '../i18n';
import ActionButton from './ActionButton';

/**
 * Shared "Go Professional / Upgrade" promotion card with feature checklist
 * (ProfileScreen). The slim SP-work-requests ribbon lives in SPProBanner;
 * this component used to also expose a 'compact' variant that lost its last
 * caller to SPProBanner and has been removed.
 *
 * Colours come from the central theme; the violet "premium" family signals
 * that Professional is a step up from the standard free experience.
 */

// Premium violet family lives in the palette now (C.violetDeep /
// C.proGradientStart|Mid|End) — pinned across modes; only shadowColor
// below still references C.violetDeep.

type Props = {
  /** Called when the user taps the promotion body */
  onPress?: () => void;
};

const FEATURE_KEYS = [
  'profile.featEarly',
  'profile.featMultiLoc',
  'profile.featRadius',
  'profile.featPriority',
] as const;

/** `onPress` is optional; the CTA still needs a handler. */
const noop = () => {};

const UpgradeProBanner: React.FC<Props> = ({ onPress }) => {
  const { t } = useI18n();
  const { base: C, profile: P } = useTheme();
  const styles = useMemo(() => makeStyles(C, P), [C, P]);

  /* ------------------------------------------------------------------ */
  /* Detailed card (profile screen)                                      */
  /* ------------------------------------------------------------------ */
  return (
    <TouchableOpacity
      activeOpacity={0.94}
      style={styles.cardWrap}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint={t('profile.upgradeSubtitle')}
    >
      <View style={styles.card}>
        {/* Header: crown tile + title/subtitle + PRO chip */}
        <View style={styles.cardHeaderRow}>
          <View style={styles.crownTileCard}>
            <Ionicons name={"crown" as any} size={24} color={C.onPrimary} />
          </View>
          <View style={styles.cardHeaderTextCol}>
            <View style={styles.titleRow}>
              <Text style={styles.cardTitle}>{t('profile.upgradeTitle')}</Text>
              <View style={styles.proChipDark}>
                <Text style={styles.proChipTextDark}>PRO</Text>
              </View>
            </View>
            <Text style={styles.cardSubtitle}>{t('profile.upgradeSubtitle')}</Text>
          </View>
        </View>

        {/* Feature checklist */}
        <View style={styles.featureList}>
          {FEATURE_KEYS.map((key) => (
            <View key={key} style={styles.featRow}>
              <View style={styles.featCheck}>
                <Ionicons name="checkmark" size={12} color={C.onPrimary} />
              </View>
              <Text style={styles.featText}>{t(key)}</Text>
            </View>
          ))}
        </View>

        {/* Footer: anchor pricing + primary CTA */}
        <View style={styles.cardFooter}>
          <View style={styles.cardPriceBlock}>
            <Text style={styles.cardPriceLabel}>{t('profile.startingFromLabel')}</Text>
            <Text style={styles.cardPrice}>{t('profile.pricePerMonth')}</Text>
          </View>
          <ActionButton
            buttonTitle={t('profile.viewPlans')}
            buttonTitleColor={C.onPrimary}
            backgroundColor={P.purple}
            onPress={onPress ?? noop}
            style={styles.cardCta}
            showRightArrow
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};


const makeStyles = (C: BasePalette, P: ProfilePalette) => StyleSheet.create({
  /* ---------- shared pieces ---------- */
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  proChipDark: {
    backgroundColor: P.purpleBadgeSoft,
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginLeft: spacing.sm,
    borderWidth: 1,
    borderColor: P.purpleBorder,
  },
  proChipTextDark: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: P.purpleBadgeInk,
  },
  /* ---------- card variant (profile screen) ---------- */
  cardWrap: {},
  card: {
    overflow: 'hidden',
    backgroundColor: P.purpleSoft,
    borderWidth: 1,
    borderColor: P.purpleBorder,
    borderRadius: 18,
    padding: 14,
    shadowColor: P.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crownTileCard: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: P.purple,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderTextCol: {
    flex: 1,
    marginLeft: 10,
  },
  cardTitle: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '800',
    color: P.purpleInk,
  },
  cardSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    color: P.purpleMuted,
    marginTop: 3,
  },
  featureList: {
    marginTop: 14,
  },
  featRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
  },
  featCheck: {
    width: 19,
    height: 19,
    borderRadius: 9.5,
    backgroundColor: P.check,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  featText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
    color: P.ink,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: P.purpleDivider,
    paddingTop: 12,
    marginTop: 5,
  },
  cardPriceBlock: {
    flexShrink: 1,
  },
  cardPriceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: P.purplePrice,
  },
  cardPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: P.purplePrice,
    marginTop: 2,
  },
  cardCta: {
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderRadius: 10,
    shadowOpacity: 0,
    elevation: 0,
  },
});
export default UpgradeProBanner;
