import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,  
  Platform,
  ScrollView,
  Modal,
  Linking,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';

import { checkUserRegistration, getTruecallerLoginStatus, sendOtp, startTruecallerLogin } from '../api';
import { useI18n } from '../i18n';
import { getLanguageDisplay } from '../data/languages';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import VoiceGuide from '../components/VoiceGuide';
import BlockingLoader from '../components/BlockingLoader';
import ActionButton from '../components/ActionButton';
import FormField from '../components/FormField';
import CountryCodePrefix from '../components/CountryCodePrefix';
import { spacing, colors, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { TRUECALLER_APP_KEY } from '../config';
import { useThemeStyles } from '../contexts/ThemeContext';

const TRUECALLER_WEB_VERIFY_OPTIONS = {
  type: 'popup', // 'btmsheet' | 'popup'
  partnerName: 'Aasaanly', // Free text: app/partner display name
  lang: 'en', // Native SDK codes: en | hi | mr | te | ml | ur | pa | ta | bn | kn | sw | ar; URI support may differ
  privacyUrl: 'https://aasaanly.com/privacy.html', 
  termsUrl: 'https://aasaanly.com/terms.html', 
  loginPrefix: 'continue', // Free text (e.g. 'continue', 'getstarted'); URI enum not documented
  loginSuffix: 'login', // login, signup, loginsignup, register, signin, verifymobile
  ctaPrefix: 'continuewith', // use, continuewith, proceedwith
  ctaColor: colors.primary, // Hex color, e.g. '#00B878'
  ctaTextColor: '#ffffff', // Hex color, e.g. '#ffffff'
  btnShape: 'round', // 'round' | 'rect'
  skipOption: 'manualdetails', // useanothernum, useanothermethod, manualdetails, later
  ttl: '60000', // Time-to-live in milliseconds, passed as a string
};

/** Screen for starting OTP or Truecaller login with a mobile number. */
const MobileInputScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { language } = (route.params as any) || {};
  const { t } = useI18n(language);
  const { login } = useAuth();
  const [phone, setPhone] = useState('');
  const hasPhoneNumber = phone.trim().length > 0;
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // In-app webview modal state
  const [webOpen, setWebOpen] = useState(false);
  const [webUrl, setWebUrl] = useState<string>('');
  const [webTitle, setWebTitle] = useState<string>('');
  const [truecallerRequestId, setTruecallerRequestId] = useState<string | null>(null);
  const [truecallerStarted, setTruecallerStarted] = useState(false);
  const [truecallerInitializing, setTruecallerInitializing] = useState(false);
  const truecallerInitializingRef = useRef(false);

  const truecallerHtml = (requestId: string) => {
    const query = new URLSearchParams({
      ...TRUECALLER_WEB_VERIFY_OPTIONS,
      requestNonce: requestId,
      partnerKey: TRUECALLER_APP_KEY,
    });

    return `
      <!doctype html>
      <html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
      <body>
        <script>
          window.location.href = ${JSON.stringify(`truecallersdk://truesdk/web_verify?${query.toString()}`)};
        </script>
      </body></html>`;
  };

  const handleSendOtp = async () => {
    const trimmed = phone.trim();
    if (!trimmed || trimmed.length < 10) {
      // Input validation UI handled below; do nothing here
      return;
    }
    try {
      setLoading(true);
      const result = await checkUserRegistration(trimmed); // Check if user is registered

      await sendOtp(trimmed);// OTP must be issued for BOTH login & sign up flows
      
      if (result.isRegistered) 
        navigation.navigate('OTPVerification', { phone: trimmed, language });
      else 
        navigation.navigate('NameOTPValidation', { phone: trimmed, language });
      
    } catch (err: any) {
      Alert.alert(t('common.error'), err.message || 'Failed to process request');
    } finally {
      setLoading(false);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    if (phone.length !== 10 || !/^[0-9]+$/.test(phone)) {
      setErrorMessage(t('mobile.invalid'));
    } else {
      setErrorMessage('');
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const openLanguagePicker = () => {
    navigation.navigate('LanguageSelection', {
      preferred: language,
    });
  };

  const openWeb = (type: 'terms' | 'privacy') => {
    const url =
      type === 'terms'
        ? 'https://www.aasaanapp.in/terms.html'
        : 'https://www.aasaanapp.in/privacy.html';
    const title = type === 'terms' ? t('mobile.tos') : t('mobile.privacy');
    setWebUrl(url);
    setWebTitle(title);
    setWebOpen(true);
  };

  const initiateTruecallerLogin = async (showError = false) => {
    if (truecallerInitializingRef.current) return;
    truecallerInitializingRef.current = true;
    setTruecallerStarted(false);
    setTruecallerInitializing(true);
    try {
      const result = await startTruecallerLogin();
      setTruecallerRequestId(result.requestId);
    } catch (error: any) {
      truecallerInitializingRef.current = false;
      setTruecallerInitializing(false);
      if (showError) {
        Alert.alert(t('common.error'), error?.message || 'Unable to start Truecaller login. Please try again.');
      }
    }
  };

  React.useEffect(() => {
    if (Platform.OS === 'android') void initiateTruecallerLogin();
  }, []);

  React.useEffect(() => {
    if (!truecallerRequestId || !truecallerStarted) return;
    let cancelled = false;

    const poll = async () => {
      const delays = [300, 700, 1200, 2000, 3000];

      for (const delay of delays) {
        if (cancelled) return;
        await new Promise(resolve => setTimeout(resolve, delay));
        if (cancelled) return;
        try {
          const result = await getTruecallerLoginStatus(truecallerRequestId);
          if (result.status === 'complete') {
            await login(result.token, result.user);
            return;
          }
          if (result.status === 'failed') {
            return;
          }
        } catch (error: any) {
          if (error?.response?.status === 404) continue;
          return;
        }
      }
    };

    void poll();
    return () => { cancelled = true; };
  }, [truecallerRequestId, truecallerStarted, login]);

  return (
    <View style={{ flex: 1}}>
        {/* Header */}
        <Header 
          title={t('mobile.header')} 
          showBackButton={true} 
          showNotification={false} 
          customRightComponent={
            <TouchableOpacity style={styles.langChip} activeOpacity={0.8} onPress={openLanguagePicker}>
              <Ionicons name="language-outline" size={16} color={colors.dark} />
              <Text style={styles.langChipText}>{getLanguageDisplay(language || 'en')}</Text>
              <Ionicons name="chevron-down" size={10} color={colors.grey} />
            </TouchableOpacity>
          }
        />
        <VoiceGuide message={t('voiceGuide.mobileInput')} language={language} />
        <ScrollView contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">

          <Text style={styles.terms}>
            {t('mobile.terms')}
            <Text style={styles.link} onPress={() => openWeb('terms')}>{t('mobile.tos')}</Text>{', '}
            <Text style={styles.link} onPress={() => openWeb('privacy')}>{t('mobile.privacy')}</Text>
          </Text>

          {Platform.OS === 'android' && (
            <>
              <View style={styles.recommendedLabel}>
                <Ionicons name="sparkles-outline" size={14} color={colors.primary} />
                <Text style={styles.recommendedText}>{t('mobile.recommended')}</Text>
              </View>
              <ActionButton
                fullWidth
                buttonIcon="log-in-outline"
                buttonTitle={t('mobile.truecallerLogin')}
                buttonTitleColor={hasPhoneNumber ? colors.primary : colors.white}
                backgroundColor={hasPhoneNumber ? colors.primarySoft : colors.primary}
                onPress={() => void initiateTruecallerLogin(true)}
                loading={truecallerInitializing}
              /> 

              <Text style={styles.methodDividerText}>{t('mobile.phoneLoginDivider')}</Text>
            
            </>
          )}

          {/* Manual mobile number login — country code is fixed to India. */}
          <FormField
            value={phone}
            onChangeText={(text) => setPhone(text.replace(/[^0-9]/g, ''))}
            placeholder={t('mobile.placeholder')}
            keyboardType="phone-pad"
            maxLength={10}
            onFocus={handleFocus}
            onBlur={handleBlur}
            error={!isFocused && errorMessage !== '' ? errorMessage : undefined}
            containerStyle={styles.inputBlock}
            prefix={<CountryCodePrefix />}
          />

          <ActionButton
            fullWidth
            buttonIcon="send-outline"
            buttonTitle={t('mobile.sendOtp')}
            buttonTitleColor={hasPhoneNumber ? colors.white : colors.primary}
            backgroundColor={hasPhoneNumber ? colors.primary : colors.primaryLight}
            onPress={handleSendOtp}
            loading={loading}
            style={styles.otpButton}
          />

          {/* Motivation */}
          {/* <View style={styles.motivation}>
            <Ionicons name="people-outline" size={14} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={styles.motivationText}>
              {t('mobile.joinHint')}
            </Text>
          </View> */}
        </ScrollView>

      {Platform.OS === 'android' && truecallerRequestId && (
        <WebView
          source={{ html: truecallerHtml(truecallerRequestId) }}
          style={styles.hiddenTruecallerWebView}
          javaScriptEnabled
          originWhitelist={['*']}
          setSupportMultipleWindows={false}
          onShouldStartLoadWithRequest={(request) => {
            if (request.url.startsWith('truecallersdk://')) {
              truecallerInitializingRef.current = false;
              setTruecallerInitializing(false);
              setTruecallerStarted(true);
              void Linking.openURL(request.url)
                .catch(() => {
                  setTruecallerStarted(false);
                });
              return false;
            }
            return true;
          }}
        />
      )}

      <BlockingLoader visible={loading} />
      {/* In-app WebView Modal */}
      <Modal visible={webOpen} animationType="slide" onRequestClose={() => setWebOpen(false)}>
        <SafeAreaProvider>
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.greyLight }}>
              <TouchableOpacity onPress={() => setWebOpen(false)} style={{ padding: 8 }}>
                <Ionicons name="close" size={18} color={colors.dark} />
              </TouchableOpacity>
              <Text style={{ fontSize: 16, fontWeight: '600', marginLeft: 6, color: colors.dark }}>{webTitle}</Text>
            </View>
            <WebView 
              style={{ flex: 1, backgroundColor: colors.card }}
              source={{ uri: webUrl }}
              startInLoadingState={true}
              contentInsetAdjustmentBehavior="never"
              renderLoading={() => (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card }}>
                  <ActivityIndicator size="large" />
                </View>
              )} 
            />
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.card,
  },

  langChip: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  langChipText: {
    marginHorizontal: spacing.xs + 2,
    fontSize: 12,
    fontWeight: '600',
    color: colors.dark,
  },
  recommendedLabel: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
  },
  recommendedText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  
  methodDividerText: {
    color: colors.grey,
    fontSize: 12,
    textAlign: 'center',
    marginVertical: spacing.lg,
  },

  // Phone field
  inputBlock: { marginTop: spacing.sm, marginBottom: 0 },
  otpButton: { marginTop: spacing.md },

  // Terms
  terms: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.grey,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  link: { color: colors.primary, fontWeight: '600' },

  hiddenTruecallerWebView: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
});

export default MobileInputScreen;
