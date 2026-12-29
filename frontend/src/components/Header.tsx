import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadows, spacing } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useNotificationCount } from '../contexts/NotificationCountContext';
import ProfileAvatar from './ProfileAvatar';
import { useThemeStyles } from '../contexts/ThemeContext';
import type { ScreenNav } from '../navigation/types';

type HeaderProps = {
  title: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  showNotification?: boolean;
  showProfileButton?: boolean;
  customLeftComponent?: React.ReactNode;
  customRightComponent?: React.ReactNode;
  belowHeaderContent?: React.ReactNode;
  keepTitleCenterAligned?: boolean;
  extraLargeTitle?: boolean;
  subheader?: string;
  titleStyle?: React.ComponentProps<typeof Text>['style'];
};

/** Max unread count rendered inside the badge before capping to "20+". */
const MAX_BADGE_COUNT = 20;

// Shared metrics so every icon control has the same comfortable touch target.
const ICON_BUTTON_SIZE = 38;

const Header: React.FC<HeaderProps> = ({
  title,
  showBackButton = true,
  onBackPress,
  showNotification = true,
  showProfileButton = false,
  customLeftComponent,
  customRightComponent,
  belowHeaderContent,
  keepTitleCenterAligned = false,
  extraLargeTitle = false,
  subheader,
  titleStyle,
}) => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<ScreenNav>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { unreadCount } = useNotificationCount();
  const topInset = Platform.OS === 'android'
    ? Math.max(insets.top, StatusBar.currentHeight ?? 0)
    : insets.top;

  const handleBackPress = useCallback(
    () => (onBackPress ? onBackPress() : navigation.goBack()),
    [onBackPress, navigation],
  );
  const handleProfilePress = useCallback(() => navigation.navigate('Profile'), [navigation]);
  const handleNotificationPress = useCallback(() => navigation.navigate('Notifications'), [navigation]);

  return (
    <View style={[styles.safeArea, { paddingTop: topInset }]}>
      <View style={styles.headerRow}>
        {customLeftComponent ?? (showBackButton && (
          <TouchableOpacity
            style={[styles.iconButton, { marginRight: spacing.md }]}
            onPress={handleBackPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={22} color={colors.dark} />
          </TouchableOpacity>
        ))}

        <View style={[styles.titleContainer, keepTitleCenterAligned && styles.centeredTitleContainer]}>
          {subheader ? <Text style={styles.subHeaderText}>{subheader}</Text> : null}
          <Text numberOfLines={1} ellipsizeMode="tail"
            style={[
              styles.headerTitle,
              keepTitleCenterAligned && styles.centerAlignedTitle,
              extraLargeTitle && styles.extraLargeTitle,
              titleStyle,
            ]}>
            {title}
          </Text>
          {belowHeaderContent}
        </View>
        {keepTitleCenterAligned && <View style={styles.titleContainer} />}

        {customRightComponent ?? (
          <View style={styles.rightActions}>
            {showProfileButton && (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={handleProfilePress}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Open profile"
              >
                {user?.picUrl ? (
                  <ProfileAvatar
                    picUrl={user?.picUrl}
                    profileName={user?.name || 'User'}
                    size={ICON_BUTTON_SIZE}
                    containerStyle={styles.profileAvatarContainer}
                  />
                ) : (
                  <Ionicons name="person-outline" size={22} color={colors.dark} />
                )}
                
              </TouchableOpacity>
            )}
            {showNotification && (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={handleNotificationPress}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={
                  unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'
                }
              >
                <Ionicons name="notifications-outline" size={22} color={colors.dark} />
                {unreadCount > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>
                      {unreadCount > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  safeArea: {
    backgroundColor: colors.card,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.grey,
    // ...shadows.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    minHeight: 56, // Ensure a minimum height for the header row
    // borderBottomWidth: 1,
    // borderColor: colors.greyLight,
  },
  iconButton: {
    width: ICON_BUTTON_SIZE,
    height: ICON_BUTTON_SIZE,
    borderRadius: ICON_BUTTON_SIZE / 2,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarContainer: {
    marginRight: 0,
    borderWidth: 1,
    borderColor: colors.greyMuted,
  },
  titleContainer: {
    flex: 1,
    // marginLeft: spacing.md,
    justifyContent: 'center',
  },
  centeredTitleContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.dark,
    textAlign: 'left',
  },
  centerAlignedTitle: {
    textAlign: 'center',
  },
  subHeaderText: {
    fontSize: 11,
    color: colors.greyMuted,
    fontFamily: 'Google Sans Flex-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  notificationBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  extraLargeTitle: {
    fontSize: 22,
  },
});

export default Header;
