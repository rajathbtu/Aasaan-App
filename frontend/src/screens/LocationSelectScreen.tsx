import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import LocationSearch from '../components/LocationSearch';
import { useI18n } from '../i18n';
import Header from '../components/Header';
import VoiceGuide from '../components/VoiceGuide';
import ErrorBanner from '../components/ErrorBanner';
import { colors, spacing, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import SafeBottomBanner from '../components/SafeBottomBanner';
import BlockingLoader from '../components/BlockingLoader';
import BottomCTA from '../components/BottomCTA';
import { offlineCacheKey, readOfflineCache, writeOfflineCache } from '../utils/offlineCache';
import { useThemeStyles } from '../contexts/ThemeContext';

const LocationSelectScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { user, updateUser } = useAuth();
  const { t, lang } = useI18n();
  const { showToast } = useToast();

  // Modes: 'edit' for profile updates, 'onboarding' for SP onboarding, 'requestcreation' for work request creation
  const mode: 'edit' | 'onboarding' | 'requestcreation' =
    (route.params?.mode as 'edit' | 'onboarding' | 'requestcreation') === 'edit'
      ? 'edit' : (route.params?.mode as 'edit' | 'onboarding' | 'requestcreation') === 'requestcreation'
        ? 'requestcreation' : 'onboarding';

  const isRequestCreationMode = mode === 'requestcreation';
  const returnToServiceSelection = isRequestCreationMode && route.params?.returnToServiceSelection === true;
  const serviceId = route.params?.serviceId as string | undefined;
  const serviceName = route.params?.serviceName as string | undefined;
  const serviceTags = (route.params?.serviceTags as string[] | undefined) || [];
  const serviceIconUrl = route.params?.serviceIconUrl as string | undefined;
  const serviceColor = route.params?.serviceColor as string | undefined;
  const requestTitle = route.params?.requestTitle as string | undefined;
  const selectedTags = (route.params?.selectedTags as string[] | undefined) || [];

  const initialLoc = isRequestCreationMode
    ? (route.params?.selectedLocation ?? null)
    : user?.serviceProviderInfo?.location || null;
  const initialRadius = (user?.serviceProviderInfo?.radius as number | undefined) ?? 20;

  const [selectedLocation, setSelectedLocation] = useState<any>(initialLoc);
  const [radius, setRadius] = useState<number>(initialRadius);
  const [isRadiusExpanded, setIsRadiusExpanded] = useState(false);
  const [saveError, setSaveError] = useState<unknown | null>(null);
  const [saving, setSaving] = useState(false);
  const [isLocationResolving, setIsLocationResolving] = useState(false);

  useEffect(() => {
    if (isRequestCreationMode) setSelectedLocation(route.params?.selectedLocation ?? null);
  }, [isRequestCreationMode, route.params?.selectedLocation]);

  if (isRequestCreationMode && !returnToServiceSelection && (!serviceId || !serviceName)) {
    return (
      <View style={styles.screen}>
        <Header title={t('sp.selectLocation.pageTitle')} showNotification={false} showBackButton={true} />
        <View style={styles.guardBody}>
          <View style={styles.guardIconWrap}>
            <Ionicons name="alert-circle-outline" size={28} color={colors.primary} />
          </View>
          <Text style={styles.guardText}>{t('createRequest.addDetails.unknownService')}</Text>
        </View>
      </View>
    );
  }

  const handleSave = async () => {
    if (saving || isLocationResolving) return;
    if (!selectedLocation || !selectedLocation.lat || !selectedLocation.lng) {
      if (isRequestCreationMode) 
          Alert.alert(t('createRequest.addDetails.locationRequiredTitle'), t('createRequest.addDetails.locationRequiredDesc'));
      else 
          Alert.alert(t('common.error'), t('sp.selectLocation.selectLocation'));
      return;
    }

    if (isRequestCreationMode) {
      const placeId = selectedLocation.place_id || selectedLocation.placeId;
      if (user?.id && placeId) {
        const cacheKey = offlineCacheKey('saved-locations', user.id);
        const savedLocations = (await readOfflineCache<Array<{ place_id: string }>>(cacheKey)) || [];
        await writeOfflineCache(cacheKey, [
          { place_id: placeId, description: selectedLocation.name || selectedLocation.description, lat: selectedLocation.lat, lng: selectedLocation.lng },
          ...savedLocations.filter((location) => location.place_id !== placeId),
        ].slice(0, 3));
      }
      if (returnToServiceSelection) {
        navigation.goBack();
      } else if (route.params?.returnToTagsRouteKey) {
        navigation.dispatch({
          ...CommonActions.setParams({ selectedLocation }),
          source: route.params.returnToTagsRouteKey,
        });
        navigation.goBack();
      } else {
        navigation.navigate('WorkRequestSelectTags', {
          serviceId,
          serviceName,
          serviceTags,
          serviceIconUrl,
          serviceColor,
          requestTitle,
          selectedTags,
          selectedLocation,
        });
      }
      return;
    }

    try {
      setSaving(true);
      const locPayload = selectedLocation?.place_id || selectedLocation?.placeId
        ? {
            name: selectedLocation.description || selectedLocation.name,
            lat: selectedLocation.lat,
            lng: selectedLocation.lng,
            placeId: selectedLocation.place_id || selectedLocation.placeId,
          }
        : {
            name: selectedLocation.name,
            lat: selectedLocation.lat,
            lng: selectedLocation.lng,
            placeId: selectedLocation.placeId,
          };
      await updateUser({ location: locPayload as any, radius });
      setSaveError(null);
      if (mode === 'edit') {
        showToast(t('common.updatedDesc'));
        navigation.popTo('Profile');
      } else if (user?.role === 'serviceProvider') {
        navigation.navigate('SPAvailable', { playVoiceGuide: true });
      } else {
        navigation.navigate('Main');
      }
      
    } catch (err: any) {
      setSaveError(err);
    } finally {
      setSaving(false);
    }
  };

  const radiusOptions = [5, 10, 15, 20];

  const displayLocationName = selectedLocation?.name || selectedLocation?.description || '';
  const hasSelection = !!displayLocationName;


  return (
    <View style={styles.screen}>
      <Header
        title={isRequestCreationMode ? (t('createRequest.addDetails.headerTitle')) : (t('sp.selectLocation.pageTitle'))}
        showBackButton={true}
        showNotification={false}
        extraLargeTitle={mode=== 'onboarding' }
      />

      {mode === 'onboarding' && <VoiceGuide message={t('voiceGuide.providerLocation')} language={lang} />}

      <View style={styles.flex}>
        <LocationSearch
          onResolvingChange={setIsLocationResolving}
          onSelect={(loc) => {
            setSelectedLocation(!loc ? null : { name: loc.description || loc.name, place_id: loc.place_id || loc.placeId, lat: loc.lat, lng: loc.lng });
          }}
          enableMap={true}
          isServiceArea={!isRequestCreationMode}
          serviceAreaRadiusKm={radius}
          initialValue={displayLocationName || ''}
          initialLocation={selectedLocation}
        />
      </View>

      {/* Bottom panel: selection summary, service radius and CTA */}
      <View style={[styles.bottomPanel, ]}>
        {hasSelection && (
          <View style={[styles.locationCard, styles.cardShadow]}>
            <View style={styles.locIconCircle}>
              <Ionicons name="location" size={16} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.locationName} numberOfLines={2}>
                {displayLocationName}
              </Text>
            </View>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
          </View>
        )}
        {isRequestCreationMode && (
          <Text style={styles.privacyNote}>{t('createRequest.addDetails.locationNote')}</Text>
        )}

        {!isRequestCreationMode && (
          <View style={[styles.radiusCard, styles.cardShadow]}>
            {/* Collapsible summary row */}
            <TouchableOpacity
              style={styles.radiusSummaryRow}
              onPress={() => setIsRadiusExpanded((prev) => !prev)}
              activeOpacity={0.7}>
              <View style={styles.locIconCircle}>
                <Ionicons name="resize" size={18} color={colors.primary} />
              </View>
              <Text style={styles.radiusSummaryText} numberOfLines={2} ellipsizeMode="tail">
                {t('sp.selectLocation.radiusSummary', { radius })}
              </Text>
              <Ionicons name={isRadiusExpanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.grey} />
            </TouchableOpacity>

            {isRadiusExpanded && (
              <>
                <View style={styles.radiusGrid}>
                  {radiusOptions.map((value) => {
                    const active = radius === value;
                    return (
                      <TouchableOpacity
                        key={value}
                        style={[styles.radiusCell, active ? styles.radiusCellActive : styles.radiusCellInactive]}
                        onPress={() => setRadius(value)}
                        activeOpacity={0.8}>
                        <Text style={[styles.radiusCellText, active && styles.radiusCellTextActive]}>{value} km</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}
          </View>
        )}

        <ErrorBanner error={saveError} onRetry={handleSave} />

        <BottomCTA
          containerStyle={styles.bottomCtaContainer}
          buttonStyle={styles.ctaShadow}
          buttonText={isRequestCreationMode ? t('createRequest.addDetails.confirmLocationButton') : t('sp.selectLocation.saveButton')}
          onPress={handleSave}
          isLoading={isLocationResolving}
          showArrow={!isLocationResolving}
        />
      </View>
      <SafeBottomBanner/>
      <BlockingLoader visible={saving} />
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.light,
  },
  flex: {
    flex: 1,
  },
  cardShadow: {
    shadowColor: colors.black,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  bottomPanel: {
    backgroundColor: colors.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.greyLight,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  locIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  locationName: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    lineHeight: 19,
    color: colors.dark,
  },
  privacyNote: {
    fontSize: 12,
    color: colors.grey,
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  guardBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  guardIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  guardText: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.grey,
    textAlign: 'center',
  },
  radiusCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.greyLight,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  radiusSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radiusSummaryText: {
    flex: 1,
    flexShrink: 1,
    fontSize: 12,
    fontFamily: 'Inter',
    lineHeight: 18,
    color: colors.dark,
    marginRight: spacing.sm,
  },
  radiusGrid: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12 as any,
  },
  radiusCell: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radiusCellInactive: {
    backgroundColor: colors.card,
    borderColor: colors.greyBorder,
  },
  radiusCellActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  radiusCellText: {
    fontSize: 12,
    fontFamily: 'Google Sans Flex-SemiBold',
    color: colors.dark,
  },
  radiusCellTextActive: {
    color: colors.white,
  },
  bottomCtaContainer: {
    padding: 0,
    paddingBottom: 0,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    marginBottom: spacing.sm,
  },
  ctaShadow: {
    shadowColor: colors.black,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
});

export default LocationSelectScreen;