import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute, usePreventRemove } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useI18n } from '../i18n';
import WorkRequestCard from '../components/WorkRequestCard';
import ActionButton from '../components/ActionButton';
import { useThemeStyles } from '../contexts/ThemeContext';
import type { RootNav, RootParamList } from '../navigation/types';

/**
 * Confirmation screen displayed after a work request has been created.
 * Shows a summary of the request and offers the user the option to
 * boost the request for increased visibility or proceed to their list
 * of requests.  Boosting triggers a payment flow handled in a
 * separate screen.
 */
const WorkRequestCreatedScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<RootNav>();
  const route = useRoute<RouteProp<RootParamList, 'WorkRequestCreated'>>();
  const { t } = useI18n();
  const { request, locationName: locationNameParam, serviceName: serviceNameParam } = route.params || {};
  const displayRequest = request && {
    ...request,
    serviceName: request.serviceName || serviceNameParam || request.service || 'Service',
    locationName: locationNameParam ?? request.locationName,
  };

  usePreventRemove(true, () => {
    navigation.navigate('Main', { screen: 'Create' });
  });

  const goToMyRequests = () => {
    navigation.navigate('Main', { screen: 'MyRequests' });
  };

  const closeScreen = () => {
    navigation.navigate('Main', { screen: 'Create' });
  };

  const handleBoost = () => {
    navigation.navigate('BoostRequest', { request });
  };

  if (!request) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="checkmark-circle" size={64} color={colors.success} style={{ marginBottom: spacing.lg }} />
        <Text style={styles.emptyTitle}>{t('createRequest.created.title')}</Text>
        <ActionButton
          fullWidth
          buttonTitle={t('createRequest.created.viewMyRequests')}
          buttonTitleColor={colors.white}
          backgroundColor={colors.primary}
          onPress={goToMyRequests}
          style={styles.primaryButton}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <ActionButton
        buttonTitle="Close"
        buttonIcon="close-circle-outline"
        backgroundColor={colors.card}
        onPress={closeScreen}
        style={styles.closeButton} />

      <View style={styles.successIconContainer}>
        <Ionicons name="checkmark-circle-sharp" size={64} color={colors.success} />
      </View>

      <Text style={styles.title}>{t('createRequest.created.title')}</Text>
      <Text style={styles.subtitle}>{t('createRequest.created.subtitle')}</Text>

      <WorkRequestCard
        request={displayRequest}
        showExpanded
      />

      <View style={styles.primaryButtonContainer}>
        <ActionButton
          fullWidth
          buttonTitle={t('createRequest.created.viewMyRequests')}
          buttonTitleColor={colors.white}
          backgroundColor={colors.primary}
          onPress={goToMyRequests}
          style={styles.primaryButton}/>
      </View>

      <Text style={styles.nextTitle}>{t('createRequest.created.nextTitle')}</Text>
      <View style={styles.stepsList}>
        <View style={styles.stepItem}>
          <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>1</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.stepPrimary}>{t('createRequest.created.step1Title')}</Text>
            <Text style={styles.stepSecondary}>{t('createRequest.created.step1Desc')}</Text>
          </View>
        </View>
        <View style={styles.stepItem}>
          <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>2</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.stepPrimary}>{t('createRequest.created.step2Title')}</Text>
            <Text style={styles.stepSecondary}>{t('createRequest.created.step2Desc')}</Text>
          </View>
        </View>
        <View style={styles.stepItem}>
          <View style={styles.stepBadge}><Text style={styles.stepBadgeText}>3</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.stepPrimary}>{t('createRequest.created.step3Title')}</Text>
            <Text style={styles.stepSecondary}>{t('createRequest.created.step3Desc')}</Text>
          </View>
        </View>
      </View>

      <View style={styles.boostCard}>
        <Text style={styles.boostTitle}>{t('createRequest.created.boostTitle')}</Text>
        <Text style={styles.boostSubtitle}>{t('createRequest.created.boostSubtitle')}</Text>
        <ActionButton
          fullWidth
          buttonTitle={t('createRequest.created.boostButton')}
          buttonTitleColor={colors.white}
          backgroundColor={colors.primary}
          onPress={handleBoost}
          style={styles.boostButton}
        />
      </View>
    </ScrollView>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: colors.light,
    marginTop: spacing.xl,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.light,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.dark,
    marginBottom: spacing.lg,
  },
  primaryButton: {
    paddingVertical: spacing.md,
  },
  primaryButtonContainer: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  successIconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.dark,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Google Sans Flex',
    color: colors.grey,
    textAlign: 'center',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  nextTitle: {
    fontSize: 16,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.dark,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  stepsList: {
    marginHorizontal: 32,
    marginVertical: spacing.md,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    borderWidth: 0.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  stepBadgeText: {
    color: colors.primary,
    fontSize: 13,
    fontFamily: 'Google Sans Flex-SemiBold',
  },
  stepPrimary: {
    fontSize: 13,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.grey,
  },
  stepSecondary: {
    fontSize: 12,
    fontFamily: 'Google Sans Flex',
    color: colors.grey,
  },
  boostCard: {
    backgroundColor: colors.primaryLight,
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  boostTitle: {
    fontSize: 14,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.primary,
    marginBottom: 2,
  },
  boostSubtitle: {
    fontSize: 12,
    fontFamily: 'Google Sans Flex',
    color: colors.grey,
    marginBottom: spacing.sm,
  },
  boostButton: {
    paddingVertical: spacing.sm,
  },
  viewRequestsText: {
    fontSize: 14,
    color: colors.primary,
    fontFamily: 'Google Sans Flex-Bold',
  },
});

export default WorkRequestCreatedScreen;