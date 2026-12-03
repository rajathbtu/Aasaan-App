import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Appearance, Platform, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSurfaces, getThemeColors, getThemeTints } from '../theme';
import type { ThemeColors, ThemeSurfaces, ThemeTints } from '../theme';

const DARK_MODE_STORAGE_KEY = 'aasaan_dark_mode';

type ThemeContextValue = {
  isDark: boolean;
  setIsDark: (isDark: boolean) => Promise<void>;
  colors: ThemeColors;
  surfaces: ThemeSurfaces;
  tints: ThemeTints;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  const colors = useMemo(() => getThemeColors(isDark), [isDark]);
  const surfaces = useMemo(() => getSurfaces(colors), [colors]);
  const tints = useMemo(() => getThemeTints(isDark), [isDark]);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(DARK_MODE_STORAGE_KEY)
      .then(value => {
        if (active && value !== null) setDark(value === 'true');
      })
      .catch(error => console.error('Failed to load theme preference:', error))
      .finally(() => {
        if (active) setReady(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (Platform.OS === 'web') {
      if (typeof document !== 'undefined') {
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
      }
      return;
    }
    Appearance.setColorScheme(isDark ? 'dark' : 'light');
  }, [isDark, ready]);

  const setIsDark = useCallback(async (value: boolean) => {
    await AsyncStorage.setItem(DARK_MODE_STORAGE_KEY, String(value));
    setDark(value);
  }, []);

  const value = useMemo(
    () => ({ isDark, setIsDark, colors, surfaces, tints }),
    [isDark, setIsDark, colors, surfaces, tints],
  );

  return (
    <ThemeContext.Provider value={value}>
      {ready ? children : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      )}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}

export function useThemeStyles<T>(
  createStyles: (
    colors: ThemeColors,
    surfaces: ThemeContextValue['surfaces'],
    tints: ThemeTints,
  ) => T,
) {
  const { colors, surfaces, tints } = useTheme();
  const styles = useMemo(() => createStyles(colors, surfaces, tints), [colors, surfaces, tints, createStyles]);
  return { colors, surfaces, tints, styles };
}

export default ThemeProvider;