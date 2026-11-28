import React, { ReactNode } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../theme';

type ProfileRowsCardLayoutProps = {
  title?: string;
  children: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

const ProfileRowsCardLayout: React.FC<ProfileRowsCardLayoutProps> = ({
  title,
  children,
  containerStyle,
}) => {
  const rows = React.Children.toArray(children).filter(Boolean);

  return (
    <View style={[styles.section, containerStyle]}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <View style={styles.card}>
        {rows.map((child, index) => (
          <React.Fragment key={index}>
            {child}
            {index < rows.length - 1 && <View style={styles.divider} />}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  title: {
    fontSize: 17,
    fontFamily: 'Google Sans Flex-SemiBold',
    color: colors.dark,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.greyLight,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.greyLight,
    marginHorizontal: spacing.lg,
  },
});

export default ProfileRowsCardLayout;
