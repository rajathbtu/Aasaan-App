import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, Platform } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useNavigationState } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme, useThemeStyles } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { colors, spacing, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useI18n } from '../i18n';
import { getLanguageDisplay } from '../data/languages';
import Header from '../components/Header';
import ErrorBanner from '../components/ErrorBanner';
import { getServices } from '../api';
import { uploadProfileImage } from '../services/profileImageUpload';
import { getOptimizedProfileImageUrl } from '../utils/profileImage';
import SafeBottomBanner from '../components/SafeBottomBanner';
import UpgradeProBanner from '../components/UpgradeProBanner';
import BlockingLoader from '../components/BlockingLoader';
import ProfileField from '../components/ProfileField';
import ProfileRowsCardLayout from '../components/ProfileRowsCardLayout';
import ActionButton from '../components/ActionButton';
import SingleSelectRadioModal from '../components/SingleSelectRadioModal';
import { offlineCacheKey, readOfflineCache, writeOfflineCache } from '../utils/offlineCache';
import type { ScreenNav } from '../navigation/types';

type ProfileSelector = 'workSinceYear' | 'birthYear' | 'gender';

/**
 * Displays and allows editing of the authenticated user's profile.  Users
 * can update their name, switch roles between end user and service
 * provider, navigate to notifications and subscription screens and
 * logout.  Certain fields (phone number) are not editable once set.
 */
const ProfileScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<ScreenNav>();
  const { user, token, updateUser, logout, setLanguage: setGlobalLanguage, refreshUser } = useAuth();
  const { isDark, setIsDark } = useTheme();
  const { t, lang } = useI18n();
  const { showToast } = useToast();
  const isBottomTabsDisplayed = useNavigationState(state => state.type === 'tab');

  // Shared services list to map ids -> display names
  type Service = { id: string; name: string; category: string; tags?: string[] };
  const [allServices, setAllServices] = useState<Service[] | null>(null);
  const [profileError, setProfileError] = useState<unknown | null>(null);
  const servicesCacheKey = user?.id ? offlineCacheKey('services', user.id) : null;

  useEffect(() => {
    (async () => {
      if (servicesCacheKey) {
        const cached = await readOfflineCache<Service[]>(servicesCacheKey);
        if (cached) setAllServices(cached);
      }
      try {
        const data = await getServices();
        const incoming = data.services as Service[];
        setAllServices(incoming);
        setProfileError(null);
        if (servicesCacheKey) await writeOfflineCache(servicesCacheKey, incoming);
      } catch (error) {
        // keep cache on failure
        setProfileError(error);
      }
    })();
  }, [servicesCacheKey]);

  const serviceNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    (allServices || []).forEach(s => { map[s.id] = s.name; });
    return map;
  }, [allServices]);

  // Derive initial values from user
  const initialName = user?.name || '';
  const initialRole: 'endUser' | 'serviceProvider' | null = user?.role ?? null;
  const initialServices: string[] = Array.isArray(user?.serviceProviderInfo?.services)
    ? (user!.serviceProviderInfo!.services as string[])
    : [];
  const initialLocation = user?.serviceProviderInfo?.location || null;
  const initialRadius = (user?.serviceProviderInfo?.radius as number | undefined) ?? 5;
  const initialWorkSinceYear = user?.serviceProviderInfo?.workSinceYear ?? null;
  const initialBirthYear = user?.serviceProviderInfo?.birthYear ?? null;
  const initialGender = user?.serviceProviderInfo?.gender ?? null;
  const initialBio = user?.serviceProviderInfo?.bio || '';

  // Pending editable state (changed only on Save)
  const [name, setName] = useState(initialName);
  const [editing, setEditing] = useState(false);
  const [pendingRole, setPendingRole] = useState<'endUser' | 'serviceProvider' | null>(initialRole);
  const [pendingServices, setPendingServices] = useState<string[]>(initialServices);
  const [pendingLocation, setPendingLocation] = useState<any>(initialLocation);
  const [pendingRadius, setPendingRadius] = useState<number>(initialRadius);
  const [pendingWorkSinceYear, setPendingWorkSinceYear] = useState(initialWorkSinceYear ? String(initialWorkSinceYear) : '');
  const [pendingBirthYear, setPendingBirthYear] = useState(initialBirthYear ? String(initialBirthYear) : '');
  const [pendingGender, setPendingGender] = useState(initialGender || '');
  const [pendingBio, setPendingBio] = useState(initialBio);
  const [editingBio, setEditingBio] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSavingName, setIsSavingName] = useState(false);
  const [isSavingBio, setIsSavingBio] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isPhotoSourcePickerVisible, setIsPhotoSourcePickerVisible] = useState(false);
  const [activeSelector, setActiveSelector] = useState<ProfileSelector | null>(null);

  useEffect(() => {
    // If user object updates (after save), sync pending state
    if (!user) return;
    setEditing(false);
    setName(user.name || '');
    setPendingRole(user.role ?? null);
    setPendingServices(Array.isArray(user?.serviceProviderInfo?.services) ? (user!.serviceProviderInfo!.services as string[]) : []);
    setPendingLocation(user?.serviceProviderInfo?.location || null);
    setPendingRadius((user?.serviceProviderInfo?.radius as number | undefined) ?? 5);
    setPendingWorkSinceYear(user?.serviceProviderInfo?.workSinceYear ? String(user.serviceProviderInfo.workSinceYear) : '');
    setPendingBirthYear(user?.serviceProviderInfo?.birthYear ? String(user.serviceProviderInfo.birthYear) : '');
    setPendingGender(user?.serviceProviderInfo?.gender || '');
    setPendingBio(user?.serviceProviderInfo?.bio || '');
    setEditingBio(false);
    if (user.aadhaarVerified) {
      setActiveSelector(current => current === 'gender' || current === 'birthYear' ? null : current);
    }
  }, [user]);

  useEffect(() => {
    (async () => {
      try {
        await refreshUser();
        setProfileError(null);
      } catch (error) {
        setProfileError(error);
      }
    })();
  }, []);

  if (!user) {
    return (
      <BlockingLoader visible={true} />
    );
  }

  const deepEqualArray = (a: any[], b: any[]) => a.length === b.length && a.every((v, i) => v === b[i]);
  const locationEqual = (a: any, b: any) => {
    if (!a && !b) return true;
    if (!a || !b) return false;
    return a.name === b.name && a.lat === b.lat && a.lng === b.lng && a.placeId === b.placeId;
  };

  const canSaveName = useMemo(
    () => !user.aadhaarVerified && editing && name.trim() !== initialName.trim(),
    [editing, name, initialName, user.aadhaarVerified],
  );
  const canSaveBio = useMemo(
    () => editingBio && pendingBio.trim() !== initialBio.trim(),
    [editingBio, pendingBio, initialBio],
  );

  const onSaveName = async () => {
    if (!canSaveName) return;
    setIsSavingName(true);
    try {
      await updateUser({ name: name.trim() });
      setProfileError(null);
      setEditing(false);
      showToast(t('common.updatedDesc'));
    } catch (err: any) {
      setProfileError(err);
    } finally {
      setIsSavingName(false);
    }
  };

  const onSaveBio = async () => {
    if (!canSaveBio) return;
    setIsSavingBio(true);
    try {
      await updateUser({ bio: pendingBio.trim() || null });
      setProfileError(null);
      setEditingBio(false);
      showToast(t('common.updatedDesc'));
    } catch (err: any) {
      setProfileError(err);
    } finally {
      setIsSavingBio(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const workSinceYears = Array.from({ length: currentYear - 1949 }, (_, index) => String(currentYear - index));
  const latestEligibleBirthYear = currentYear - 14; // allow minimum age of 14 for service providers
  const birthYears = Array.from({ length: latestEligibleBirthYear - 1945 + 1 }, (_, index) => String(latestEligibleBirthYear - index));
  const selectorConfig: Record<ProfileSelector, {
    title: string; options: { label: string; value: string }[]; value: string;
    onSelect: (value: string) => void;
  }> = {
    workSinceYear: {
      title: t('profile.workSinceYear'),
      options: [...workSinceYears.map(year => ({ label: year, value: year }))],
      value: pendingWorkSinceYear,
      onSelect: setPendingWorkSinceYear,
    },
    birthYear: {
      title: t('profile.birthYear'),
      options: [...birthYears.map(year => ({ label: year, value: year }))],
      value: pendingBirthYear,
      onSelect: setPendingBirthYear,
    },
    gender: {
      title: t('profile.gender'),
      options: [{ label: t('profile.genderMale'), value: 'male' },
      { label: t('profile.genderFemale'), value: 'female' },
      { label: t('profile.genderTransgender'), value: 'transgender' }],
      value: pendingGender,
      onSelect: setPendingGender,
    },
  };
  const activeSelection = activeSelector ? selectorConfig[activeSelector] : null;
  const ratingCount = user.userRating?.count ?? 0;

  const selectOption = (value: string) => {
    if (!activeSelection) return;
    activeSelection.onSelect(value);
    setActiveSelector(null);

    setIsUpdating(true);
    const updates: any = activeSelector === 'workSinceYear'
      ? { workSinceYear: value ? Number(value) : null }
      : activeSelector === 'birthYear'
        ? { birthYear: value ? Number(value) : null }
        : { gender: value || null };
    void updateUser(updates)
      .then(() => {
        setProfileError(null);
        showToast(t('common.updatedDesc'));
      })
      .catch((error) => setProfileError(error))
      .finally(() => setIsUpdating(false));
  };

  const chooseProfilePhoto = async (source: 'camera' | 'library') => {
    if (!token || isUploadingPhoto) return;
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          showToast(t('profile.cameraPermissionRequired'));
          return;
        }
      } else {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          showToast(t('profile.photoLibraryPermissionRequired'));
          return;
        }
      }

      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: source === 'library',
        aspect: [1, 1],
        quality: 0.9,
        exif: false,
      };
      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync({ ...options, cameraType: ImagePicker.CameraType.front })
        : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled || !result.assets[0]) return;

      setIsUploadingPhoto(true);
      await uploadProfileImage(token, result.assets[0]);
      await refreshUser();
      setProfileError(null);
      showToast(t('profile.photoSubmitted'));
    } catch (error) {
      setProfileError(error);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const showPhotoSourceOptions = () => setIsPhotoSourcePickerVisible(true);
  const onDarkModeChange = (value: boolean) => {
    void setIsDark(value)
      .then(() => setProfileError(null))
      .catch(error => setProfileError(error));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Header title={t('profile.header')} showBackButton={true} showNotification={false} />
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        {/* Profile photo */}
        <View style={styles.photoSection}>
          <TouchableOpacity
            style={{ position: 'relative', marginBottom: spacing.xs }}
            onPress={showPhotoSourceOptions}
            disabled={isUploadingPhoto || Platform.OS === 'web'}
            accessibilityRole="button"
            accessibilityLabel={t('profile.changePhotoTitle')}>
            <View style={styles.avatarShell}>
              {user.picUrl ? (
                <Image
                  source={{ uri: getOptimizedProfileImageUrl(user.picUrl) }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="cover" cachePolicy="memory-disk" />
              ) : (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={pendingGender === 'male' ? 'man' : pendingGender === 'female' ? 'woman' : 'person'}
                    size={56} color={colors.greyMuted} />
                </View>
              )}
            </View>
            {Platform.OS !== 'web' && (
              <View style={styles.cameraBtn} pointerEvents="none">
                <Ionicons name="camera" size={14} color={colors.white} />
              </View>
            )}
          </TouchableOpacity>
          {Platform.OS !== 'web' && (
            <Text style={styles.photoNote}>
              {user.picModeration === 'under_review'
                ? t('profile.photoUnderReview') : user.picModeration === 'blocked'
                  ? t('profile.photoBlocked') : t('profile.tapToChangePhoto')}
            </Text>
          )}
          <View style={styles.aadhaarStatus}>
            <Ionicons name={user.aadhaarVerified ? 'shield-checkmark' : 'shield-outline'}
              size={14} color={user.aadhaarVerified ? colors.successDark : colors.grey} />
            <Text style={[ styles.aadhaarStatusText, user.aadhaarVerified && styles.aadhaarStatusVerified]}>
              {user.aadhaarVerified ? t('profile.aadhaarVerified') : t('profile.aadhaarNotVerified')}
            </Text>
          </View>
        </View>

        {user.isModerator && (
          <TouchableOpacity
            style={styles.moderationLink}
            onPress={() => navigation.navigate('ProfileImageModeration')}
            accessibilityRole="button"
          >
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
            <Text style={styles.moderationLinkText}>{t('profilePhotoModeration.openQueue')}</Text>
            <Ionicons name="chevron-forward" size={17} color={colors.grey} />
          </TouchableOpacity>
        )}

        {/* Aadhaar offline e-KYC via UIDAI OTP (Sandbox) */}
        <TouchableOpacity
          style={styles.moderationLink}
          onPress={() => navigation.navigate('AadhaarKyc')}
          accessibilityRole="button"
        >
          <Ionicons name="finger-print-outline" size={18} color={colors.primary} />
          <Text style={styles.moderationLinkText}>Verify Aadhaar with OTP</Text>
          <Ionicons name="chevron-forward" size={17} color={colors.grey} />
        </TouchableOpacity>

        <ProfileRowsCardLayout>
          <ProfileField
            title={t('profile.yourRating')}
            titleIcon="star-outline"
            fieldType="textfield"
            value={ratingCount ? `${user.userRating?.average?.toFixed(1) ?? '0.0'} / 5` : t('profile.noRatingsYet')}
            fieldEditIcon="pencil"
            onPress={() => showToast(t('profile.noRatingsYet'))}/>
        </ProfileRowsCardLayout>

        <ProfileRowsCardLayout title={t('profile.personalInfo')}>
          <ProfileField
            title={t('profile.yourName')}
            titleIcon="person-outline"
            fieldType="textfield"
            value={name}
            editing={editing && !user.aadhaarVerified}
            onChangeText={setName}
            placeholder={t('profile.yourName')}
            onPress={() => {
              if (!user.aadhaarVerified) {
                setEditing(true);
                setEditingBio(false);
              }
              else showToast(t('profile.nameNotEditable'));
            }}
            fieldEditIcon={user.aadhaarVerified ? 'lock-closed' : 'pencil'}
            trailingContent={canSaveName ? (
              <ActionButton
                buttonTitle={t('common.saveChanges')}
                buttonTitleColor={colors.white}
                backgroundColor={colors.primary}
                onPress={onSaveName}
                loading={isSavingName}
                style={styles.inlineSaveBtn}
              />
            ) : undefined}/>

          <ProfileField
            title={t('profile.mobileNumber')}
            titleIcon="call-outline"
            fieldType="textfield"
            value={user?.phoneNumber || user?.phone || ''}
            fieldEditIcon="lock-closed"
            onPress={() => showToast(t('profile.phoneNotEditable'))}/>

          <ProfileField
            title={t('profile.birthYear')}
            titleIcon="calendar-outline"
            fieldType="textfield"
            value={pendingBirthYear || t('profile.birthYearPlaceholder')}
            fieldEditIcon={user.aadhaarVerified ? 'lock-closed' : 'pencil'}
            containerStyle={styles.providerProfileField}
            onPress={() => {
              if (!user.aadhaarVerified) setActiveSelector('birthYear');
              else showToast(t('profile.birthYearNotEditable'));
            }}/>

          <ProfileField
            title={t('profile.gender')}
            titleIcon="male-female-outline"
            fieldType="textfield"
            value={pendingGender === 'male'
              ? t('profile.genderMale')
              : pendingGender === 'female'
                ? t('profile.genderFemale')
                : pendingGender === 'transgender'
                  ? t('profile.genderTransgender')
                  : t('profile.genderPlaceholder')}
            fieldEditIcon={user.aadhaarVerified ? 'lock-closed' : 'pencil'}
            containerStyle={styles.providerProfileField}
            onPress={() => {
              if (!user.aadhaarVerified) setActiveSelector('gender');
              else showToast(t('profile.genderNotEditable'));
            }}/>

          <ProfileField
            title={t('roleSelect.title')}
            titleIcon="people-outline"
            fieldType="textfield"
            value={pendingRole === 'serviceProvider' ? t('roleSelect.spTitle')
              : pendingRole === 'endUser' ? t('roleSelect.endUserTitle'): t('roleSelect.subtitle')}
            fieldEditIcon="pencil"
            onPress={() => navigation.navigate('RoleSelect', { mode: 'edit' })} />
        </ProfileRowsCardLayout>

        {/* Service Provider Information */}
        {pendingRole === 'serviceProvider' && (
          <>
            <ProfileRowsCardLayout title={t('profile.servicesYouOffer')}>
              <ProfileField
                titleIcon="briefcase-outline"
                fieldType="custom"
                containerStyle={styles.providerProfileField}
                onPress={() =>
                  navigation.navigate('SPSelectServices', {
                    mode: 'edit',
                    initialSelected: pendingServices,
                    onDone: async (sel: string[]) => {
                      setPendingServices(sel);
                      setIsUpdating(true);
                      try {
                        await updateUser({ services: sel });
                        setProfileError(null);
                        showToast(t('common.updatedDesc'));
                      } catch (error) {
                        setProfileError(error);
                      } finally {
                        setIsUpdating(false);
                      }
                    },
                  })
                }>
                <View style={styles.servicesChipsRow}>
                  {pendingServices.length > 0 ? pendingServices.map((svc: string) => (
                    <View key={svc} style={styles.serviceChipPrimary}>
                      <Text style={styles.serviceChipTextWhite}>{serviceNameMap[svc] || svc}</Text>
                    </View>
                  )) : (
                    <Text style={styles.profileFieldValue}>{t('profile.noServices')}</Text>
                  )}
                </View>
              </ProfileField>
            </ProfileRowsCardLayout>

            <ProfileRowsCardLayout title={t('profile.serviceArea')}>
              <ProfileField
                title={'Within ' + pendingRadius + ' km of'}
                titleIcon="location-outline"
                fieldType="custom"
                containerStyle={styles.providerProfileField}
                onPress={() => navigation.navigate('LocationSelect', { mode: 'edit' })}>
                <View style={styles.serviceAreaContent}>
                  <View style={styles.locationValue}>
                    <Text style={styles.profileFieldValue} numberOfLines={2}>
                      {pendingLocation?.name || pendingLocation?.description || t('profile.noLocation')}
                    </Text>
                  </View>
                </View>
              </ProfileField>
            </ProfileRowsCardLayout>

            <ProfileRowsCardLayout title={t('profile.experienceDetails')}>
            <ProfileField
              title={t('profile.workSinceYear')}
              titleIcon="calendar-outline"
              fieldType="textfield"
              value={pendingWorkSinceYear || t('profile.workSinceYearPlaceholder')}
              fieldEditIcon="pencil"
              containerStyle={styles.providerProfileField}
              onPress={() => setActiveSelector('workSinceYear')}/>


            <ProfileField
              title={t('profile.aboutMe')}
              titleIcon="document-text-outline"
              fieldType="textfield"
              value={pendingBio}
              editing={editingBio}
              onPress={() => setEditingBio(true)}
              onChangeText={setPendingBio}
              placeholder={t('profile.aboutMePlaceholder')}
              fieldEditIcon="pencil"
              maxLines={10}
              trailingContent={canSaveBio ? (
                <ActionButton
                  buttonTitle={t('common.saveChanges')}
                  buttonTitleColor={colors.white}
                  backgroundColor={colors.primary}
                  onPress={onSaveBio}
                  loading={isSavingBio}
                  style={styles.inlineSaveBtn}/>
              ) : undefined}
              containerStyle={styles.providerProfileField}/>
            </ProfileRowsCardLayout>
          </>
        )}

        {/* Additional Settings */}
        <ProfileRowsCardLayout title={t('profile.additionalSettings')}>
          
          <ProfileField
            title={t('profile.languageLabel')}
            titleIcon="language-outline"
            fieldType="textfield"
            value={getLanguageDisplay(user?.language || lang || 'en')}
            fieldEditIcon="pencil"
            onPress={() =>
              navigation.navigate('LanguageSelection', {
                preferred: user?.language || lang,
                mode: 'edit',
              })} />

          <ProfileField
            title={t('profile.darkMode')}
            titleIcon="moon-outline"
            fieldType="custom"
            onPress={() => onDarkModeChange(!isDark)}
            trailingContent={
              <Switch
                value={isDark}
                onValueChange={onDarkModeChange}
                thumbColor={isDark ? colors.primary : colors.white}
                trackColor={{ true: colors.primaryBorder, false: colors.greyLight }}
              />
            }>
              <Text style={styles.profileFieldValue}>Use a dark theme in the app</Text>
          </ProfileField>
        </ProfileRowsCardLayout>

        {/* Professional Plans Promotion */}
        {user.role === 'serviceProvider' && (
          <View style={styles.section}>
            <UpgradeProBanner
              variant="card"
              onPress={() => navigation.navigate('Subscription')}/>
          </View>
        )}

        {/* Account Actions */}
        <ProfileRowsCardLayout>
          <ProfileField
            title={t('profile.logout')}
            titleIcon="log-out-outline"
            fieldType="custom"
            fieldEditIcon="pencil"
            onPress={async () => {
              setIsUpdating(true);
              try {
                await logout();
              } finally {
                setIsUpdating(false);
              }
            }}>
            {null}
          </ProfileField>

          <ProfileField
            title={t('profile.deactivate')}
            titleIcon="alert-circle-outline"
            fieldType="custom"
            fieldEditIcon="pencil"
            onPress={() => showToast(t('profile.deactivateDesc'))}>
            {null}
          </ProfileField>
        </ProfileRowsCardLayout>

        <Text style={styles.versionText}>Version 1.2.0</Text>
      </ScrollView>

      <SingleSelectRadioModal
        visible={activeSelector !== null}
        title={activeSelection?.title ?? ''}
        options={activeSelection?.options ?? []}
        selectedValue={activeSelection?.value ?? ''}
        onSelect={selectOption}
        onClose={() => setActiveSelector(null)}/>

      <SingleSelectRadioModal
        visible={isPhotoSourcePickerVisible}
        title={t('profile.changePhotoTitle')}
        options={[
          { label: t('profile.takePhoto'), value: 'camera', icon: 'camera-outline' },
          { label: t('profile.chooseFromLibrary'), value: 'library', icon: 'images-outline' },
          { label: t('common.cancel'), value: 'cancel', icon: 'close-outline' },
        ]}
        selectedValue=""
        showRadio={false}
        onSelect={(source) => {
          setIsPhotoSourcePickerVisible(false);
          if (source === 'camera' || source === 'library') void chooseProfilePhoto(source);
        }}
        onClose={() => setIsPhotoSourcePickerVisible(false)}/>

      <ErrorBanner error={profileError} onRetry={refreshUser} />
      {!isBottomTabsDisplayed && <SafeBottomBanner />}
      <BlockingLoader visible={isUpdating || isUploadingPhoto} />
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  photoSection: {
    alignItems: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  avatarShell: {
    height: 96,
    width: 96,
    borderRadius: 48,
    overflow: 'hidden',
    backgroundColor: colors.greyLight,
    borderWidth: 4,
    borderColor: colors.white,
    shadowColor: colors.black,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  cameraBtn: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    backgroundColor: colors.primary,
    borderRadius: 999,
    padding: 8,
    shadowColor: colors.black,
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  photoNote: {
    fontSize: 12,
    fontFamily: 'Google Sans Flex',
    color: colors.grey,
  },
  aadhaarStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  aadhaarStatusText: {
    fontSize: 12,
    fontFamily: 'Google Sans Flex-SemiBold',
    color: colors.grey,
  },
  aadhaarStatusVerified: {
    color: colors.successDark,
  },
  moderationLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
  },
  moderationLinkText: { flex: 1, color: colors.primary, fontSize: 14, fontWeight: '600' },
  section: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  providerProfileField: {
    marginTop: 0,
    marginBottom: 0,
  },
  serviceAreaContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationValue: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  radiusValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.greyLight,
    paddingLeft: spacing.md,
  },
  profileFieldContent: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.grey,
    marginBottom: spacing.xs,
  },
  inlineSaveBtn: {
    // Compact pill slotted into ProfileField's trailing slot.
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  servicesChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  serviceChipPrimary: {
    backgroundColor: colors.primaryLight,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 6,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  serviceChipTextWhite: {
    color: colors.secondary,
    fontFamily: 'Google Sans Flex-SemiBold', 
    fontSize: 13, 
  },
  profileFieldValue: {
    color: colors.grey,
    fontSize: 13,
    fontFamily: 'Inter',
    flexShrink: 1,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 10,
    color: colors.greyMuted,
    marginVertical: spacing.lg,
  },
});

export default ProfileScreen;