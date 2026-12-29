import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation, useRoute, usePreventRemove } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { languages } from '../data/languages';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useAuth } from '../contexts/AuthContext';
import { translations, SupportedLocale } from '../i18n/translations';
import Header from '../components/Header';
import VoiceGuide from '../components/VoiceGuide';
import BottomCTA from '../components/BottomCTA';
import BlockingLoader from '../components/BlockingLoader';
import { spacing, colors, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useToast } from '../contexts/ToastContext';
import { prepareTargetLanguage } from '../services/translation';
import { useThemeStyles } from '../contexts/ThemeContext';
import type { AuthOrAppNavigation, AuthOrAppRoute } from '../navigation/types';
 
const LanguageSelectionScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<AuthOrAppNavigation>();
  const route = useRoute<AuthOrAppRoute<'LanguageSelection'>>();
  const { setLanguage, user } = useAuth();
  const { showToast } = useToast();
  const preferred = (route.params && route.params.preferred) || undefined;
  // Mode: 'edit' used when opened for profile-update flows, 'onboarding' otherwise
  const mode: 'edit' | 'onboarding' = route.params?.mode === 'edit' ? 'edit' : 'onboarding';
  const [canLeave, setCanLeave] = useState(false);
  const [saving, setSaving] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(
    preferred || user?.language || null
  );

  // Prevent leaving only during onboarding (no user) until Continue is pressed
  const prevent = !user && !canLeave;
  usePreventRemove(prevent, () => {});

  // Disable header back button menu and native gestures while preventing remove
  useEffect(() => {
    navigation.setOptions?.({ headerBackButtonMenuEnabled: false, gestureEnabled: !prevent });
  }, [navigation, prevent]);

  const t = useMemo(() => {
    const lang = (selectedLanguage || 'en') as SupportedLocale;
    return translations[lang];
  }, [selectedLanguage]);

  const handleLanguageSelect = (langCode: string) => {
    setSelectedLanguage(langCode);
  };

  const handleContinue = async () => {
    if (!selectedLanguage) return;
    setSaving(true);
    void prepareTargetLanguage(selectedLanguage).catch((error) => {
      console.warn('Failed to prepare the selected translation language:', error);
    });
    try {
      await setLanguage(selectedLanguage);

      if (user && mode === 'edit') {
        setCanLeave(true);
        showToast(t.common.updatedDesc);
        navigation.goBack();
        return;
      }

      navigation.navigate('MobileInput', { language: selectedLanguage });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1}}>
      <View style={styles.container}>
        {/* Header */}
        <Header 
          title={t.language.title} 
          showBackButton={mode === 'edit'} 
          showNotification={false}
          extraLargeTitle={mode=== 'onboarding' } 
          keepTitleCenterAligned={mode!== 'edit'} />

        {mode === 'onboarding' && (
          <VoiceGuide message={translations.hi.voiceGuide.languageSelection}
            followUpMessage={translations.en.voiceGuide.languageSelection}
            language="hi" />
        )}

        {/* Language Selection Content */}
        <ScrollView 
          contentContainerStyle={styles.languageSelection}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.subtitle}>{t.language.subtitle}</Text>
          <Text style={styles.description}>{t.language.description}</Text>

          {languages.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.languageOption,
                selectedLanguage === lang.code && styles.selectedOption,
              ]}
              onPress={() => handleLanguageSelect(lang.code)}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedLanguage === lang.code }}
            >
              <View style={styles.languageInfo}>
                <View style={[styles.languageIcon, { backgroundColor: lang.color }]}>
                  <Text style={styles.languageIconText}>{lang.icon}</Text>
                </View>
                <View>
                  <Text style={styles.languageLabel}>{lang.nativeLabel}</Text>
                  <Text style={styles.languageSubLabel}>{lang.label}</Text>
                </View>
              </View>
              <View style={selectedLanguage === lang.code ? styles.radioSelected : styles.radioUnselected}>
                {selectedLanguage === lang.code && (
                  <Icon name="check" size={16} color={colors.primary} />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <BottomCTA
          buttonText={t.common.continue}
          onPress={handleContinue}
          isDisabled={!selectedLanguage}
          showArrow={!!selectedLanguage}
        />
        <BlockingLoader visible={saving} />
      </View>
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  languageSelection: {
    padding: 16,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    color: colors.grey,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    color: colors.greyMuted,
    marginBottom: 16,
  },
  languageOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.greyBorder,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  selectedOption: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  languageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  languageIconText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
  },
  languageLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
  },
  languageSubLabel: {
    fontSize: 12,
    color: colors.grey,
  },
  radioSelected: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioUnselected: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.greyBorder,
  },
});

export default LanguageSelectionScreen;
