import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import { radius, shadows, spacing } from '../theme';
import type { ThemeColors } from '../theme';
import ActionButton from './ActionButton';
import { useI18n } from '../i18n';
import { useToast } from '../contexts/ToastContext';
import type { SupportedLocale } from '../i18n/translations';
import { useThemeStyles } from '../contexts/ThemeContext';

type Props = {
  disabled?: boolean;
  analyzing?: boolean;
  analyzingLabel?: string;
  onSubmitTranscript: (transcript: string) => void;
};

const recognitionLocales: Record<SupportedLocale, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  gu: 'gu-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
};

const appendTranscript = (previous: string, next: string) => {
  const existing = previous.trim();
  const addition = next.trim();
  return existing ? `${existing} ${addition}` : addition;
};

const normalizeLocale = (value: string) => value.replace(/_/g, '-').toLowerCase();

const VoiceTranscription: React.FC<Props> = (props) =>
  Platform.OS === 'web' ? null : <NativeVoiceTranscription {...props} />;

const NativeVoiceTranscription: React.FC<Props> = ({
  disabled = false,
  analyzing = false,
  analyzingLabel,
  onSubmitTranscript,
}) => {
  const { colors, styles } = useThemeStyles(createStyles);
  const { t, lang } = useI18n();
  const { showToast } = useToast();
  const recognizedTextRef = useRef('');
  const recognitionFailedRef = useRef(false);
  const recognitionActiveRef = useRef(false);
  const startInProgressRef = useRef(false);
  const [status, setStatus] = useState<'idle' | 'starting' | 'listening'>('idle');
  const [transcript, setTranscript] = useState('');
  const [showTranscriptInput, setShowTranscriptInput] = useState(false);
  const listeningPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (status !== 'listening') {
      listeningPulse.stopAnimation();
      listeningPulse.setValue(0);
      return;
    }

    const pulse = Animated.loop(Animated.sequence([
      Animated.timing(listeningPulse, { toValue: 1, duration: 1100, useNativeDriver: true }),
      Animated.timing(listeningPulse, { toValue: 0, duration: 1100, useNativeDriver: true }),
    ]));
    pulse.start();
    return () => pulse.stop();
  }, [listeningPulse, status]);

  const listeningHaloOpacity = listeningPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0.2],
  });
  const listeningHaloScale = listeningPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  useFocusEffect(useCallback(() => () => {
    if (recognitionActiveRef.current) {
      recognitionFailedRef.current = true;
      recognitionActiveRef.current = false;
      ExpoSpeechRecognitionModule.abort();
    }
  }, []));

  useSpeechRecognitionEvent('result', (event) => {
    const text = event.results[0]?.transcript?.trim();
    if (text) {
      if (event.isFinal) {
        recognizedTextRef.current = appendTranscript(recognizedTextRef.current, text);
      }
      const recognizedText = event.isFinal
        ? recognizedTextRef.current
        : appendTranscript(recognizedTextRef.current, text);
      setTranscript(recognizedText);
      setShowTranscriptInput(true);
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    recognitionActiveRef.current = false;
    if (event.error === 'aborted') return;
    recognitionFailedRef.current = true;
    setStatus('idle');
    const messageKey = event.error === 'language-not-supported'
      ? 'voiceTranscription.unsupported'
      : event.error === 'not-allowed'
        ? 'voiceTranscription.permissionDenied'
        : event.error === 'no-speech' || event.error === 'speech-timeout'
          ? 'voiceTranscription.noSpeech'
          : 'voiceTranscription.unavailable';
    showToast(t(messageKey));
  });

  useSpeechRecognitionEvent('end', () => {
    recognitionActiveRef.current = false;
    if (recognitionFailedRef.current) return;
    const text = recognizedTextRef.current.trim();
    setStatus('idle');
    if (!text) {
      showToast(t('voiceTranscription.noSpeech'));
      return;
    }
    setTranscript(text);
    setShowTranscriptInput(true);
  });

  const handlePress = async () => {
    if (status === 'listening') {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    if (status !== 'idle' || analyzing || disabled || startInProgressRef.current) return;

    startInProgressRef.current = true;
    setStatus('starting');
    setTranscript('');
    recognizedTextRef.current = '';
    recognitionFailedRef.current = false;

    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        showToast(t('voiceTranscription.permissionDenied'));
        setStatus('idle');
        return;
      }
      if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) {
        showToast(t('voiceTranscription.unavailable'));
        setStatus('idle');
        return;
      }

      const locale = recognitionLocales[lang];
      const { locales } = await ExpoSpeechRecognitionModule.getSupportedLocales({});
      const hasLocale = locales.length === 0 || locales.some((supported) =>
        normalizeLocale(supported).split('-')[0] === normalizeLocale(locale).split('-')[0]
      );
      if (!hasLocale) {
        showToast(t('voiceTranscription.unsupported'));
        setStatus('idle');
        return;
      }

      recognitionActiveRef.current = true;
      ExpoSpeechRecognitionModule.start({
        lang: locale,
        interimResults: true,
        continuous: true,
        recordingOptions: { persist: false },
      });
      setStatus('listening');
    } catch {
      recognitionActiveRef.current = false;
      showToast(t('voiceTranscription.unavailable'));
      setStatus('idle');
    } finally {
      startInProgressRef.current = false;
    }
  };

  const dismissTranscript = () => {
    if (recognitionActiveRef.current) {
      recognitionFailedRef.current = true;
      recognitionActiveRef.current = false;
      ExpoSpeechRecognitionModule.abort();
    }
    setStatus('idle');
    setTranscript('');
    setShowTranscriptInput(false);
    recognizedTextRef.current = '';
  };

  const canSubmit = !!transcript.trim() && status === 'idle' && !analyzing && !disabled;
  const submitText = t('voiceTranscription.submit');
  const microphoneButton = (
    <TouchableOpacity
      style={[styles.voiceButton, status === 'listening' && styles.voiceButtonListening]}
      onPress={handlePress}
      disabled={status === 'starting' || analyzing || disabled}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={t(status === 'listening'
        ? 'voiceTranscription.stop'
        : 'voiceTranscription.start')}>
      {status === 'starting'
        ? <ActivityIndicator color={colors.white} />
        : status === 'listening'
          ? <><Ionicons name="stop" size={22} color={colors.white} /><Text style={styles.stopButtonText}>STOP</Text></>
          : <Ionicons name="mic" size={22} color={colors.white} />}
    </TouchableOpacity>
  );

  return (
    <View style={styles.voiceSection}>
      {showTranscriptInput ? (
        <View style={[styles.voiceCard, styles.voiceCardWithTranscript]}>
          {status === 'listening' && (
            <Animated.View
              pointerEvents="none"
              style={[styles.listeningPulse, {
                opacity: listeningHaloOpacity,
                transform: [{ scale: listeningHaloScale }],
              }]}
            />
          )}
          {status === 'listening' && <View pointerEvents="none" style={styles.listeningPulseMask} />}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={dismissTranscript}
            disabled={status === 'starting' || analyzing}
            activeOpacity={0.7}>
            <Ionicons name="close" size={20} color={colors.dark} />
          </TouchableOpacity>
          <View style={[styles.voiceCardContent, styles.voiceCardContentWithTranscript]}>
            <View style={styles.transcriptHeader}>
              {status === 'listening' && (
                <View style={styles.listeningIndicator}>
                  <Ionicons name="mic" size={16} color={colors.error} />
                  <Text style={styles.voiceListening}>{t('voiceTranscription.listening')}</Text>
                </View>
              )}
            </View>
            <TextInput
              style={styles.voiceInput}
              value={transcript}
              onChangeText={setTranscript}
              placeholder={t('voiceTranscription.transcriptPlaceholder')}
              placeholderTextColor={colors.greyMuted}
              multiline
              editable={!disabled && !analyzing && status === 'idle'}
              accessibilityLabel={t('voiceTranscription.transcriptPlaceholder')}
              textAlignVertical="top"
            />
            <View style={styles.transcriptActions}>
              {microphoneButton}
              <ActionButton
                buttonTitle={analyzing ? analyzingLabel || t('voiceTranscription.analyzing') : submitText}
                buttonIcon="send"
                buttonTitleColor={colors.white}
                backgroundColor={colors.primary}
                onPress={() => onSubmitTranscript(transcript.trim())}
                disabled={!canSubmit}
                loading={analyzing}
              />
            </View>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.voiceCard}
          onPress={handlePress}
          disabled={status === 'starting' || analyzing || disabled}
          activeOpacity={1}>
          {status === 'listening' && (
            <Animated.View
              pointerEvents="none"
              style={[styles.listeningPulse, {
                opacity: listeningHaloOpacity,
                transform: [{ scale: listeningHaloScale }],
              }]}
            />
          )}
          {status === 'listening' && <View pointerEvents="none" style={styles.listeningPulseMask} />}
          <View style={styles.voiceCardContent}>
            <View style={styles.voiceText}>
              <Text style={styles.voiceTitle}>{t('voiceTranscription.title')}</Text>
              {status === 'listening'
                ? (
                  <View style={styles.listeningIndicator}>
                    <Ionicons name="mic" size={16} color={colors.error} />
                    <Text style={styles.voiceSubtitle}>{t('voiceTranscription.listening')}</Text>
                  </View>
                )
                : (
                  <Text style={styles.voiceSubtitle}>
                    {analyzing ? analyzingLabel || t('voiceTranscription.analyzing') : t('voiceTranscription.subtitle')}
                  </Text>
                )}
            </View>
            <View style={[styles.voiceButton, status === 'listening' && styles.voiceButtonListening]} pointerEvents="none">
              {status === 'starting'
                ? <ActivityIndicator color={colors.white} />
                : status === 'listening'
                  ? <><Ionicons name="stop" size={24} color={colors.white} /><Text style={styles.stopButtonText}>STOP</Text></>
                  : <Ionicons name="mic" size={24} color={colors.white} />}
            </View>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  voiceSection: {
    paddingHorizontal: spacing.md,
  },
  voiceCard: {
    position: 'relative',
    overflow: 'visible',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primarySoft,
    ...shadows.md,
  },
  listeningPulse: {
    ...StyleSheet.absoluteFill,
    margin: -8,
    borderRadius: radius.lg + 8,
    backgroundColor: colors.primary,
    zIndex: 0,
    elevation: 0,
  },
  listeningPulseMask: {
    ...StyleSheet.absoluteFill,
    margin: 1,
    borderRadius: radius.lg - 1,
    backgroundColor: colors.primarySoft,
    zIndex: 1,
  },
  voiceCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
    elevation: 2,
  },
  voiceCardContentWithTranscript: {
    flex: 0,
    flexDirection: 'column',
    alignItems: 'stretch',
    alignSelf: 'stretch',
  },
  voiceCardWithTranscript: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  voiceText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  voiceTitle: {
    fontSize: 15,
    fontFamily: 'Google Sans Flex-SemiBold',
    color: colors.dark,
  },
  voiceSubtitle: {
    fontSize: 13,
    fontFamily: 'Google Sans Flex',
    color: colors.grey,
  },
  voiceListening: {
    fontSize: 13,
    fontFamily: 'Google Sans Flex',
    color: colors.grey,
    paddingRight: 36,
  },
  listeningIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  transcriptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 3,
    elevation: 3,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  voiceInput: {
    width: '100%',
    minHeight: 60,
    maxHeight: 132,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Google Sans Flex',
    color: colors.dark,
  },
  voiceButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  transcriptActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  voiceButtonListening: {
    width: 82,
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.error,
  },
  stopButtonText: {
    marginLeft: spacing.xs,
    fontSize: 12,
    fontFamily: 'Google Sans Flex-SemiBold',
    color: colors.white,
  },
});

export default VoiceTranscription;
