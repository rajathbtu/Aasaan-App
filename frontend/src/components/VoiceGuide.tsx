import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { useI18n } from '../i18n';
import { radius, spacing } from '../theme';
import type { ThemeColors } from '../theme';
import { useThemeStyles } from '../contexts/ThemeContext';
import type { SupportedLocale } from '../i18n/translations';

type Props = {
  message: string;
  language?: string;
  followUpMessage?: string;
  autoPlayOnce?: boolean;
  showReplay?: boolean;
};

const speechLocales: Record<SupportedLocale, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  gu: 'gu-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
};

const normalizeLocale = (locale: string) => locale.replace(/_/g, '-').toLowerCase();

const VoiceGuide: React.FC<Props> = ({ message, language, followUpMessage, autoPlayOnce = false, showReplay = true }) => {
  const { colors, styles } = useThemeStyles(createStyles);
  const { t, lang } = useI18n(language);
  const locale = speechLocales[lang] || speechLocales.en;
  const focused = useRef(false);
  const requestId = useRef(0);
  const hasAutoPlayed = useRef(false);
  const [unavailable, setUnavailable] = useState(false);

  const play = useCallback(async () => {
    if (!focused.current || !message.trim()) return;

    const currentRequestId = ++requestId.current;
    try {
      await Speech.stop();
      const voices = await Speech.getAvailableVoicesAsync();
      if (!focused.current || currentRequestId !== requestId.current) return;

      const languageCode = normalizeLocale(locale).split('-')[0];
      const voice = voices.find((item) => normalizeLocale(item.language) === normalizeLocale(locale))
        || voices.find((item) => normalizeLocale(item.language).split('-')[0] === languageCode);
      if (!voice) {
        setUnavailable(true);
        return;
      }

      setUnavailable(false);
      Speech.speak(message, {
        language: locale,
        voice: voice.identifier,
        onDone: () => {
          if (followUpMessage && focused.current && currentRequestId === requestId.current) {
            Speech.speak(followUpMessage, { language: 'en-IN' });
          }
        },
        onError: (error) => {
          console.warn('Failed to play voice guide:', error);
          if (focused.current && currentRequestId === requestId.current) setUnavailable(true);
        },
      });
    } catch (error) {
      console.warn('Failed to load voices for the voice guide:', error);
      if (focused.current && currentRequestId === requestId.current) setUnavailable(true);
    }
  }, [locale, message, followUpMessage]);

  useFocusEffect(useCallback(() => {
    focused.current = true;
    if (!autoPlayOnce || !hasAutoPlayed.current) {
      hasAutoPlayed.current = true;
      void play();
    }
    return () => {
      focused.current = false;
      requestId.current += 1;
      void Speech.stop().catch((error) => console.warn('Failed to stop voice guide:', error));
    };
  }, [autoPlayOnce, play]));

  if (unavailable || !showReplay) return null;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.replay}
        onPress={() => void play()}
        accessibilityRole="button"
        accessibilityLabel={t('voiceGuide.replay')}>
        <Ionicons name="volume-high-outline" size={20} color={colors.primary} />
        <Text style={styles.replayText}>{t('voiceGuide.replay')}</Text>
      </TouchableOpacity>
    </View>
  );
};

const createStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 150,
    right: spacing.md,
    zIndex: 10,
    elevation: 10,
    alignItems: 'center',
    width: 100,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primarySoft,
  },
  replay: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  replayText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
});

export default VoiceGuide;
