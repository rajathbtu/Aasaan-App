import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, BackHandler } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import VoiceGuide from '../components/VoiceGuide';
import BottomCTA from '../components/BottomCTA';
import { colors, spacing, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n';
import { getLanguageDisplay } from '../data/languages';
import BlockingLoader from '../components/BlockingLoader';
import { useThemeStyles } from '../contexts/ThemeContext';
import { resetToAuthenticatedRoute } from '../navigation/authRoutes';
import type { RootNav, RootParamList } from '../navigation/types';

const STICKY_HEIGHT = 96; // approx height of the bottom CTA area (padding + button + note)

/**
 * Allows the newly registered user to choose whether they want to use
 * Aasaan as an end user (someone requesting services) or as a service
 * provider.  The selected role is persisted to the backend and the
 * onboarding flow branches accordingly.
 */
const RoleSelectScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<RootNav>();
  const route = useRoute<RouteProp<RootParamList, 'RoleSelect'>>();
  // Mode: 'edit' when opened from profile-update flows, otherwise 'onboarding'
  const mode: 'edit' | 'onboarding' = route.params?.mode === 'edit' ? 'edit' : 'onboarding';
  const { user, updateUser } = useAuth();
  const { t, lang } = useI18n();
  const [selectedRole, setSelectedRole] = useState<'endUser' | 'serviceProvider' | null>(
    user?.role === 'endUser' || user?.role === 'serviceProvider' ? (user.role as 'endUser' | 'serviceProvider') : null
  );
  const [saving, setSaving] = useState(false);
  const allowOnboardingNavigation = useRef(false);

  const languageDisplay = useMemo(() => getLanguageDisplay(lang), [lang]);

  const confirmSelection = async () => {
    if (!selectedRole) return;
    try {
      setSaving(true);
      const updatedUser = await updateUser({ role: selectedRole });
      if (mode === 'edit') {
        if (selectedRole === 'serviceProvider') {
          navigation.navigate('SPSelectServices', { mode: 'edit' });
        } else {
          navigation.navigate('Main');
        }
      } else if (updatedUser) {
        allowOnboardingNavigation.current = true;
        resetToAuthenticatedRoute(navigation, updatedUser);
      }
    } catch (err: any) {
      Alert.alert(t('common.error'), err?.message || t('roleSelect.updateRoleError'));
    } finally {
      setSaving(false);
    }
  };

  const Card = ({
    role,
    title,
    subtitle,
    desc,
    icon,
    tint,
    border,
  }: {
    role: 'endUser' | 'serviceProvider';
    title: string;
    subtitle: string;
    desc: string;
    icon: keyof typeof Ionicons.glyphMap;
    tint: string;
    border: string;
  }) => {
    const { colors, styles } = useThemeStyles(createStyles);
    const selected = selectedRole === role;
    return (
      <TouchableOpacity
        onPress={() => setSelectedRole(role)}
        activeOpacity={0.9}
        style={[ styles.card, { borderColor: selected ? border : colors.greyLight,
            backgroundColor: selected ? colors.primarySoft : colors.card}]}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIdentity}>
            <Ionicons name={icon} size={24} color={tint} />
            <Text style={styles.cardSubtitle}>{subtitle}</Text>
          </View>
          <View style={[styles.checkbox, { borderColor: selected ? border : colors.greyLight, backgroundColor: selected ? border : colors.card }]}>
            {selected && <Ionicons name="checkmark-sharp" size={18} color={colors.white} />}
          </View>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardDesc}>{desc}</Text>
        </View>
        <Ionicons name={icon} size={76} color={tint} style={styles.cardWatermark} />
      </TouchableOpacity>
    );
  };

  React.useEffect(() => {
    // Only prevent going back during onboarding; allow back in edit mode
    if (mode === 'edit') return;

    const backHandler = () => true;

    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!allowOnboardingNavigation.current) e.preventDefault();
    });

    const backHandlerListener = BackHandler.addEventListener('hardwareBackPress', backHandler);

    return () => {
      unsubscribe();
      backHandlerListener.remove();
    };
  }, [navigation]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.light }}>
      <Header
        title={'Choose your Role'}
        showBackButton={mode === 'edit'} // Show back button only in edit mode
        showNotification={false}
        customRightComponent={mode !== 'edit' && (
          <TouchableOpacity
            onPress={() => navigation.navigate('LanguageSelection', { mode: 'edit' })}
            style={styles.langPill}>
            <Ionicons name="language-outline" size={16} color={colors.dark} />
            <Text style={styles.langText}>{languageDisplay}</Text>
            <Ionicons name="chevron-down" size={14} color={colors.grey} />
          </TouchableOpacity>
        )}
      />
      {/* small spacer to normalize gap below header across platforms */}
      <View style={{ height: spacing.sm }} />

      <ScrollView contentContainerStyle={{ padding: spacing.xl, paddingBottom: STICKY_HEIGHT + spacing.xl }}>
        <View style={{ marginBottom: spacing.xl, alignItems: 'center' }}>
          <Text style={styles.title}>{t('roleSelect.title')}</Text>
          <Text style={styles.subtitle}>{t('roleSelect.subtitle')}</Text>
        </View>

        {mode === 'onboarding' && <VoiceGuide message={t('voiceGuide.roleSelection')} language={lang} />}

        <View style={{ gap: spacing.md }}>
          <Card
            role="endUser"
            title={t('roleSelect.endUserTitle')}
            subtitle={t('roleSelect.endUserSubtitle')}
            desc={t('roleSelect.endUserDesc')}
            icon="person-outline"
            tint={colors.primary}
            border={colors.primary}
          />
          <Card
            role="serviceProvider"
            title={t('roleSelect.spTitle')}
            subtitle={t('roleSelect.spSubtitle')}
            desc={t('roleSelect.spDesc')}
            icon="briefcase-outline"
            tint={colors.primary}
            border={colors.primary}
          />
        </View>

        {/* Motivation element */}
        {( mode !== 'edit' && <View style={styles.motivationBox}  >
          <View style={[styles.iconWrap, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="people" size={20} color={colors.primary} />
          </View>
          <Text style={styles.motivationText}>{t('roleSelect.motivation', { count: '10,000+' })}</Text>
        </View>
        )}
      </ScrollView>

      {/* Sticky bottom confirm CTA */}
      <BottomCTA
        isSticky={true}
        noteText={mode !== 'edit' ? t('roleSelect.changeRoleNote') : undefined}
        buttonText={t('roleSelect.confirmButton')}
        onPress={confirmSelection}
        isLoading={saving}
        isDisabled={!selectedRole || saving}
        showArrow={!!selectedRole}
      />
      <BlockingLoader visible={saving} />
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  title: {
    fontSize: 22,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.dark,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Google Sans Flex',
    color: colors.grey,
    textAlign: 'center',
  },
  card: {
    padding: spacing.lg + 2,
    borderRadius: radius.xl + 2,
    borderWidth: 2,
    backgroundColor: colors.card,
    minHeight: 180,
    position: 'relative',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  cardIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardContent: {
    paddingRight: 48,
  },
  cardWatermark: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.md,
    opacity: 0.12,
  },
  iconWrap: {
    padding: spacing.md,
    borderRadius: 999,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.dark,
  },
  cardSubtitle: {
    fontSize: 15,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.primary,
  },
  cardDesc: {
    fontSize: 14,
    fontFamily: 'Inter',
    color: colors.grey,
    marginTop: spacing.sm,
  },
  motivationBox: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primarySoft,
    backgroundColor: colors.paper,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  motivationText: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter',
    color: colors.grey,
    marginLeft: spacing.md
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: 6,
  },
  langText: {
    fontSize: 12,
    color: colors.dark,
    fontWeight: '600',
  },
});

export default RoleSelectScreen;