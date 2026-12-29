import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n';
import Header from '../components/Header';
import BlockingLoader from '../components/BlockingLoader';
import ActionButton from '../components/ActionButton';
import FormField from '../components/FormField';
import VoiceGuide from '../components/VoiceGuide';
import { spacing, colors, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useThemeStyles } from '../contexts/ThemeContext';
import { resetToAuthenticatedRoute } from '../navigation/authRoutes';
import type { RootNav, RootParamList } from '../navigation/types';
import type { RouteProp } from '@react-navigation/native';

/**
 * Collects the user's full name after successful OTP verification.
 * BUSINESS LOGIC UNCHANGED â€” UI only styled to match HTML mockup.
 */
const NameDetailsUpdateScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<RootNav>();
  const route = useRoute<RouteProp<RootParamList, 'NameDetailsUpdate'>>();
  const { language } = route.params || {};
  const { t } = useI18n(language);
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    const nameRegex = /^[\p{L}\s]+$/u; // Allow only letters and spaces
    const name_trimmed = name.trim();

    if (!name_trimmed) {
      Alert.alert(t('nameReg.nameRequired'), t('nameReg.nameRequiredDesc'));
      return;
    }
    if (!nameRegex.test(name_trimmed)) {
      Alert.alert(t('nameReg.invalidName'), t('nameReg.invalidNameDesc'));
      return;
    }

    try {
      setLoading(true);
      const updatedUser = await updateUser({ name: name_trimmed });
      if (updatedUser) resetToAuthenticatedRoute(navigation, updatedUser);
    } catch (err: any) {
      Alert.alert(t('common.error'), err.message || 'Failed to update name');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View >
        <Header title={t('nameReg.header')} showBackButton={true} showNotification={false}/>
        <View style={{ height: spacing.sm }} />
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled">
          <View style={styles.separator} />          

          {/* Full name */}
          <FormField
            icon="person"
            label={t('nameReg.fullName')}
            value={name}
            onChangeText={setName}
            placeholder={t('nameReg.fullNamePlaceholder')}
            containerStyle={styles.block}/>

          {/* Verify & Continue (uses existing handle) */}
          <ActionButton
            fullWidth
            buttonIcon="checkmark-circle-outline"
            buttonTitle={t('common.saveChanges')}
            buttonTitleColor={colors.white}
            backgroundColor={colors.primary}
            onPress={handleContinue}
            loading={loading}
            style={styles.cta}
          />

        </ScrollView>

        <BlockingLoader visible={loading} />
        <VoiceGuide message={t('voiceGuide.nameRegistration')} language={language} />
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  scroll: { paddingHorizontal: 16, paddingBottom: 16, backgroundColor: colors.card },

  separator: { height: 1, backgroundColor: colors.greyLight, marginBottom: 16 },

  block: { marginBottom: 16 },

  // CTA
  cta: {
    borderRadius: radius.lg,
    paddingVertical: 14,
    marginTop: 4,
  },

});

export default NameDetailsUpdateScreen;
