import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Spinner from './Spinner';
import { colors } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useThemeStyles } from '../contexts/ThemeContext';

type BlockingLoaderProps = {
  visible: boolean;
};

const BlockingLoader: React.FC<BlockingLoaderProps> = ({ visible }) => {
  const { colors, styles } = useThemeStyles(createStyles);
  if (!visible) return null;

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {}}
    >
      <View style={styles.overlay} pointerEvents="auto">
        <View style={styles.loader}>
          <Spinner size="small" color={colors.primary} />
        </View>
      </View>
    </Modal>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.overlay,
  },
  loader: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.card,
    shadowColor: colors.black,
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
});

export default BlockingLoader;