import React, { useState, useCallback, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Image, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, type ScrollViewInstance, type TextInputInstance,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { isAxiosError } from 'axios';
import { colors, spacing, radius, shadows, textStyles } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import Header from '../components/Header';
import ErrorBanner from '../components/ErrorBanner';
import type { Location } from '../components/LocationSearch';
import { Service, ServiceCard, ServiceCategoryGrid, useServiceCatalog } from '../components/ServiceSelection';
import ServicesSearchBar from '../components/ServicesSearchBar';
import VoiceTranscription from '../components/VoiceTranscription';
import { useI18n } from '../i18n';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { analyzeWorkRequest } from '../api';
import { offlineCacheKey, readOfflineCache } from '../utils/offlineCache';
import useScrolledPastBoundary from '../hooks/useScrolledPastBoundary';
import { useThemeStyles } from '../contexts/ThemeContext';
import type { ScreenNav } from '../navigation/types';

const WorkRequestSelectServiceScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<ScreenNav>();
  const { t } = useI18n();
  const { showToast } = useToast();

  const { user, token } = useAuth();
  const userId = user?.id;
  const { services, popularServices, query, setQuery, filtered, servicesError, refreshInBackground } = useServiceCatalog(userId);
  const serviceSelectionScrollViewRef = useRef<ScrollViewInstance>(null);
  const serviceSearchInputRef = useRef<TextInputInstance>(null);
  const categoryPositions = useRef<Record<string, number>>({});
  const [allServicesOffset, setAllServicesOffset] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAnalyzingTranscript, setIsAnalyzingTranscript] = useState(false);
  const { targetScrollY: searchBarScrollOffset,
    isPastBoundary: showHeaderSearch,
    onTargetLayout: onSearchBarLayout, onScroll,
  } = useScrolledPastBoundary();
  const [savedLocation, setSavedLocation] = useState<Location | null>(null);

  useFocusEffect(useCallback(() => {
    let isActive = true;
    void (async () => {
      const locations = userId
        ? await readOfflineCache<Location[]>(offlineCacheKey('saved-locations', userId))
        : null;
      if (isActive) {
        setSavedLocation(locations?.[0] ?? null);
      }
    })();
    return () => {
      isActive = false;
    };
  }, [userId]));

  const navigateToRequestDetails = useCallback((
    service: Service,
    prefill?: { requestTitle: string; selectedTags: string[] },
  ) => {
    const serviceParams = {
      serviceId: service.id,
      serviceName: service.name,
      serviceTags: service.tags || [],
      serviceIconUrl: service.iconUrl,
      serviceColor: service.color,
      mode: 'requestcreation' as const,
      ...prefill,
    };
    if (savedLocation && Number.isFinite(savedLocation.lat) && Number.isFinite(savedLocation.lng)) {
      navigation.navigate('WorkRequestSelectTags', { ...serviceParams, selectedLocation: savedLocation });
    } else {
      navigation.navigate('LocationSelect', { ...serviceParams, selectedLocation: savedLocation });
    }
  }, [navigation, savedLocation]);

  const handleServicePress = (service: Service) => navigateToRequestDetails(service);

  const analyzeDescription = useCallback(async (description: string) => {
    if (!token || !services) {
      showToast(t('createRequest.selectService.requestAnalysisFailed'));
      return;
    }

    setIsAnalyzingTranscript(true);
    try {
      const suggestion = await analyzeWorkRequest(token, description);
      const service = services.find((item) => item.id === suggestion.serviceId);
      if (!service) {
        showToast(t('createRequest.selectService.requestAnalysisFailed'));
        return;
      }
      navigateToRequestDetails(service, {
        requestTitle: suggestion.title,
        selectedTags: suggestion.tags,
      });
    } catch (error) {
      showToast(isAxiosError(error) && error.response?.status === 422
        ? t('createRequest.selectService.requestAnalysisNoMatch')
        : t('createRequest.selectService.requestAnalysisFailed'));
    } finally {
      setIsAnalyzingTranscript(false);
    }
  }, [navigateToRequestDetails, services, showToast, t, token]);

  const handleTranscriptSubmit = useCallback((transcript: string) => {
    void analyzeDescription(transcript);
  }, [analyzeDescription]);

  const openLocationSelection = () => {
    navigation.navigate('LocationSelect', {
      mode: 'requestcreation',
      returnToServiceSelection: true,
      selectedLocation: savedLocation,
    });
  };

  const focusSearch = () => {
    serviceSelectionScrollViewRef.current?.scrollTo({ y: searchBarScrollOffset ?? 0, animated: true });
    requestAnimationFrame(() => serviceSearchInputRef.current?.focus());
  };

  const scrollToCategory = (category: string) => {
    setSelectedCategory(category);
    serviceSelectionScrollViewRef.current?.scrollTo({
      y: category === 'all' ? allServicesOffset : allServicesOffset + (categoryPositions.current[category] ?? 0),
      animated: true,
    });
  };

  const savedLocationName = savedLocation?.description;
  const hasData = services && services.length > 0;
  const categories = Object.keys(filtered);

  const placeholderTexts = [
    t('createRequest.selectService.searchPlaceholder'),
    t('createRequest.selectService.searchPlaceholder1'),
    t('createRequest.selectService.searchPlaceholder2')
  ];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.light }}
      behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}>
      {/* Top bar */}
      <Header title="aasaanly" showNotification={true} showBackButton={false}
        belowHeaderContent={
          <TouchableOpacity
            style={styles.locationHeaderButton}
            onPress={openLocationSelection}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={savedLocationName ? `${savedLocationName}, ${t('common.change')}` : t('sp.selectLocation.selectLocation')}>
            <Ionicons name="location-outline" size={13} color={colors.grey} />
            <Text style={styles.locationHeaderText} numberOfLines={1}>
              {savedLocationName || t('sp.selectLocation.selectLocation')}
            </Text>
            <Ionicons name="chevron-down" size={16} color={colors.primary} />
          </TouchableOpacity>
        }
        customLeftComponent={showHeaderSearch ? (
          <TouchableOpacity
            style={styles.headerSearchButton}
            onPress={focusSearch}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={t('createRequest.selectService.searchPlaceholder')}>
            <Ionicons name="search-outline" size={22} color={colors.dark} />
          </TouchableOpacity>
        ) : null}
        keepTitleCenterAligned={true}
        titleStyle={textStyles.brandLogo}/>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}
          ref={serviceSelectionScrollViewRef }
          onScroll={onScroll}
          scrollEventThrottle={16}>

          {/* Hero: title + illustration */}
          <View style={styles.heroSection}>
            <View style={styles.heroTextWrap}>
              <Text style={[styles.heroTitle]}>
                Get work done
                <Text style={[textStyles.brandLogo]}> aasaanly</Text>
              </Text>
              <Text style={styles.heroSubtitle}>Trusted professionals, at your service</Text>
            </View>
            <Image
              source={require('../../assets/sofa_graphic_banner.png')}
              style={styles.heroArt}
              resizeMode="contain"
            />
          </View>

          {/* Search bar */}
          <View style={styles.searchSection} onLayout={onSearchBarLayout }>
            <ServicesSearchBar
              placeholders={placeholderTexts}
              value={query}
              onChangeText={setQuery}
              inputRef={serviceSearchInputRef }
            />
          </View>

          {hasData && categories.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryChips}>
              <TouchableOpacity
                style={[styles.categoryChip, selectedCategory === 'all' && styles.categoryChipSelected]}
                onPress={() => scrollToCategory('all')}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedCategory === 'all' }}>
                <Ionicons name="grid-outline" size={16} color={selectedCategory === 'all' ? colors.primary : colors.dark} />
                <Text style={[styles.categoryChipText, selectedCategory === 'all' && styles.categoryChipTextSelected]}>All</Text>
              </TouchableOpacity>
              {categories.map((category) => {
                const isSelected = selectedCategory === category;
                const icon = 'apps-outline';
                return (
                  <TouchableOpacity
                    key={category}
                    style={[styles.categoryChip, isSelected && styles.categoryChipSelected]}
                    onPress={() => scrollToCategory(category)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}>
                    {/* <Ionicons name={icon} size={16} color={isSelected ? colors.primary : colors.dark} /> */}
                    <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextSelected]}>{category}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {!hasData && (
            <View style={styles.loadingState}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.loadingText}>Loading services...</Text>
            </View>
          )}

          {/* Popular Services */}
          {hasData && query.trim() === '' && popularServices.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { marginBottom: spacing.lg }]}>
                {t('createRequest.selectService.popularServices')}
              </Text>
              <View style={styles.gridRow}>
                {popularServices.map((service) => (
                  <ServiceCard key={service.id} service={service} onPress={() => handleServicePress(service)} />
                ))}
              </View>
            </View>
          )}

          {/* All Services */}
          {hasData && (
            <View style={styles.section} onLayout={(event) => setAllServicesOffset(event.nativeEvent.layout.y)}>
              {query.trim() === '' && <Text style={styles.sectionTitle}>{t('createRequest.selectService.allServices')}</Text>}
              <ServiceCategoryGrid
                servicesByCategory={filtered}
                onServicePress={handleServicePress}
                onCategoryLayout={(category, y) => { categoryPositions.current[category] = y; }}
              />
            </View>
          )}

          {hasData && Object.keys(filtered).length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="search-outline" size={24} color={colors.primary} />
              </View>
              <Text style={styles.emptyText}>{t('No matching service found')}</Text>
            </View>
          )}

          {/* Trust banner */}
          {hasData && query.trim() === '' && (
            <View style={styles.trustBanner}>
              <View style={styles.trustIconWrap}>
                <Ionicons name="sparkles-outline" size={26} color={colors.primary} />
              </View>
              <View style={styles.trustTextWrap}>
                <Text style={styles.trustTitle}>Find the right help, aasaanly</Text>
                <Text style={styles.trustSubtitle}>Explore services & choose what works for you</Text>
              </View>
            </View>
          )}

        </ScrollView>
      <ErrorBanner error={servicesError} onRetry={refreshInBackground} />
      <View pointerEvents="box-none" style={styles.voiceFloating}>
        <VoiceTranscription
          disabled={!hasData || !token}
          analyzing={isAnalyzingTranscript}
          analyzingLabel={t('createRequest.selectService.requestAnalysisAnalyzing')}
          onSubmitTranscript={handleTranscriptSubmit}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  // -- Hero --
  heroSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    marginBottom: spacing.md,
  },
  heroTextWrap: {
    flex: 1,
    paddingRight: spacing.xs,
  },
  heroTitle: {
    fontSize: 24,
    fontFamily: 'Google Sans Flex-Bold',
    color: colors.dark,
  },
  
  heroSubtitle: {
    fontSize: 14,
    fontFamily: 'Google Sans Flex',
    color: colors.grey,
  },
  heroArt: {
    width: 132,
    height: 120,
  },

  // -- Search --
  searchSection: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  categoryChips: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.greyLight,
    backgroundColor: colors.surface,
  },
  categoryChipSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  categoryChipText: {
    color: colors.dark,
    fontSize: 13,
    fontFamily: 'Google Sans Flex',
  },
  categoryChipTextSelected: {
    color: colors.primary,
    fontFamily: 'Google Sans Flex-SemiBold',
  },
  headerSearchButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  // -- Sections --
  scrollContent: {
    paddingBottom: 320,
  },
  voiceFloating: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    zIndex: 10,
  },
  locationHeaderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
    width: 260,
  },
  locationHeaderText: {
    color: colors.dark,
    fontSize: 13,
    fontFamily: 'Google Sans Flex',
    flexShrink: 1,
  },
  section: {
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.lg,
    textTransform: 'uppercase',
  },
  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    columnGap: spacing.lg,
  },

  // -- Trust banner --
  trustBanner: {
    ...shadows.md,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  trustIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  trustTextWrap: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  trustTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark,
  },
  trustSubtitle: {
    fontSize: 13,
    color: colors.grey,
    marginTop: 2,
  },

  // -- States --
  loadingState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  loadingText: {
    color: colors.grey,
    marginTop: spacing.sm,
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    marginBottom: spacing.md,
  },
  emptyText: {
    color: colors.grey,
    fontSize: 15,
  },
});

export default WorkRequestSelectServiceScreen;