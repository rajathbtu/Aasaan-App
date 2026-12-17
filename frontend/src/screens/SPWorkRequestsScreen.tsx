import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Animated,
  PanResponder,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Linking,
  Platform,
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { acceptWorkRequest, listWorkRequests, undoAccept } from '../api';
import { useAuth } from '../contexts/AuthContext';
import { colors, spacing, radius, surfaces, textStyles } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useI18n } from '../i18n';
import { useToast } from '../contexts/ToastContext';
import Header from '../components/Header';
import VoiceGuide from '../components/VoiceGuide';
import ErrorBanner from '../components/ErrorBanner';
import ServiceIcon from '../components/ServiceIcon';
import ProfileAvatar from '../components/ProfileAvatar';
import SafeBottomBanner from '../components/SafeBottomBanner';
import SkeletonLoader from '../components/SkeletonLoader';
import UpgradeProBanner from '../components/UpgradeProBanner';
import EmptyState from '../components/EmptyState';
import { offlineCacheKey, readOfflineCache, writeOfflineCache } from '../utils/offlineCache';
import { buildTimeAgo, getDistanceKm } from '../utils/commonUtils';
import Spinner from '../components/Spinner';
import SegmentedTabs from '../components/SegmentedTabs';
import RateAndReviewModal from '../components/RateAndReviewModal';
import ActionButton from '../components/ActionButton';
import { translateText } from '../services/translation';
import { transliterateRomanizedHindi } from '../utils/hindiTransliteration';
import useScrolledPastBoundary from '../hooks/useScrolledPastBoundary';
import { useThemeStyles } from '../contexts/ThemeContext';

async function translateValues(values: string[], locale: string, sourceLocale: string | undefined,
    isCancelled: () => boolean, onUpdate: (translations: Record<string, string>) => void) {
  
  const translations: Record<string, string> = {};

  for (const value of values) {
    if (isCancelled()) return;
    try {
      const translated = await translateText(value, locale, sourceLocale);
      if (translated) translations[value] = translated;
    } catch (error) {
      console.warn('Failed to translate a work request:', error);
      const transliterated = locale === 'hi' ? transliterateRomanizedHindi(value) : null;
      if (transliterated) translations[value] = transliterated;
    }

    if (!isCancelled() && Object.keys(translations).length > 0) {
      onUpdate({ ...translations });
    }
  }
}

/** Helper: ensure provider has completed profile before using this screen */
function validateProviderProfile(user: any): { ok: boolean; next: 'services' | 'location' | null } {
  if (!user || user.role !== 'serviceProvider') return { ok: true, next: null };
  const sp = user.serviceProviderInfo || {};
  const hasServices = Array.isArray(sp.services) && sp.services.length > 0;
  const hasLocation = !!sp.location && typeof sp.location.lat === 'number' && typeof sp.location.lng === 'number';
  const validRadius = typeof sp.radius === 'number' && [5, 10, 15, 20].includes(sp.radius);
  if (!hasServices) return { ok: false, next: 'services' };
  if (!hasLocation || !validRadius) return { ok: false, next: 'location' };
  return { ok: true, next: null };
}

const SwipeableRequestCard: React.FC<{
  enabled: boolean;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  children: React.ReactNode;
}> = ({ enabled, onSwipeLeft, onSwipeRight, children }) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const handlers = useRef({ enabled, onSwipeLeft, onSwipeRight });
  handlers.current = { enabled, onSwipeLeft, onSwipeRight };
  const panResponder = useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, gesture) =>
      handlers.current.enabled &&
      Math.abs(gesture.dx) > 10 &&
      Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
    onPanResponderMove: (_, gesture) =>
      translateX.setValue(Math.max(-50, Math.min(50, gesture.dx))),
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx >= 50) handlers.current.onSwipeRight?.();
      if (gesture.dx <= -50) handlers.current.onSwipeLeft?.();
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
    },
    onPanResponderTerminationRequest: () => false,
    onPanResponderTerminate: () =>
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start(),
  })).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={{ transform: [{ translateX }] }}
    >
      {children}
    </Animated.View>
  );
};

/**
 * Service provider work requests screen.  Displays available and accepted
 * requests, allows filtering by date or distance, and lets providers
 * express interest in new requests.  The layout mirrors the provided mockup with a
 * header, segmented control, filter chips, stylised cards and a
 * promotional banner.
 */
const SPWorkRequestsScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const { token, user } = useAuth();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { t, lang } = useI18n();
  const { showToast } = useToast();
  const timeAgo = buildTimeAgo(t);
  const [requests, setRequests] = useState<any[]>([]);
  const requestsRef = useRef(requests);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'all' | 'accepted' | 'closed'>('all');
  const [closedRequests, setClosedRequests] = useState<any[]>([]);
  const [closedLoading, setClosedLoading] = useState(false);
  const [closedRequestsLoaded, setClosedRequestsLoaded] = useState(false);
  const [ratingRequest, setRatingRequest] = useState<any | null>(null);
  const [filter, setFilter] = useState<'all' | 'today' | 'within3'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [processingRequestIds, setProcessingRequestIds] = useState<Set<string>>(() => new Set());
  const processingRequestIdsRef = useRef(processingRequestIds);
  const [requestError, setRequestError] = useState<unknown | null>(null);
  const [titleTranslations, setTitleTranslations] = useState<{
    locale: string; values: Record<string, string>;}>({ locale: '', values: {} });
  const [locationTranslations, setLocationTranslations] = useState<{
    locale: string; values: Record<string, string>;}>({ locale: '', values: {} });
  const [showOriginalTitles, setShowOriginalTitles] = useState<Set<string>>(() => new Set());
  const [showProBanner, setShowProBanner] = useState(true);
  const [playVoiceGuide, setPlayVoiceGuide] = useState(
    route.params?.playVoiceGuide === true);
  const notificationRequestId = route.params?.highlightedRequestId as string | undefined;
  const [highlightedRequestId, setHighlightedRequestId] = useState<string | null>(
    notificationRequestId || null);
  const listRef = useRef<FlatList<any>>(null);
  const { isPastBoundary: showStickyControls, onTargetLayout: onControlsLayout,
    onScroll,} = useScrolledPastBoundary();
  const userId = user?.id;
  const requestsCacheKey = userId ? offlineCacheKey('provider-requests', userId) : null;
  const closedRequestsCacheKey = userId ? offlineCacheKey('provider-closed-requests', userId) : null;
  const allRequests = useMemo(() => [...requests, ...closedRequests], [requests, closedRequests]);
  const requestTitles = useMemo(
    () => allRequests.map((request) => typeof request.title === 'string' ? request.title.trim() : '')
      .filter((title) => title.length > 0),
    [allRequests]);
  const requestLocations = useMemo(
    () => allRequests.map((request) => typeof request.locationName === 'string' ? request.locationName.trim() : '')
      .filter((location) => location.length > 0),
    [allRequests]);
  const requestTitlesKey = JSON.stringify([...new Set(requestTitles)]);
  const requestLocationsKey = JSON.stringify([...new Set(requestLocations)]);

  useEffect(() => {
    if (!route.params?.playVoiceGuide) return;
    setPlayVoiceGuide(true);
    navigation.setParams({ playVoiceGuide: undefined });
  }, [navigation, route.params?.playVoiceGuide]);

  useEffect(() => {
    let cancelled = false;
    void translateValues(JSON.parse(requestTitlesKey), lang, undefined, () => cancelled,
      (values) => setTitleTranslations({ locale: lang, values }));

    return () => { cancelled = true; };
  }, [lang, requestTitlesKey]);

  useEffect(() => {
    let cancelled = false;
    void translateValues(JSON.parse(requestLocationsKey), lang, 'en', () => cancelled,
      (values) => setLocationTranslations({ locale: lang, values }));

    return () => { cancelled = true; };
  }, [lang, requestLocationsKey]);

  const updateRequestProcessing = (id: string, processing: boolean) => {
    const next = new Set(processingRequestIdsRef.current);
    if (processing) next.add(id);
    else next.delete(id);
    processingRequestIdsRef.current = next;
    setProcessingRequestIds(next);
  };
  
  const filterOptions = [
    { value: 'today', labelKey: 'spRequests.filterToday', iconName: 'time-outline' },
    { value: 'within3', labelKey: 'spRequests.filterWithin3', iconName: 'location-outline' },
  ] as const;

  // Fetch work requests from the API
  const fetchRequests = async () => {
    if (!token || !requestsCacheKey) return;
    try {
      setLoading(true);
      const cached = await readOfflineCache<any[]>(requestsCacheKey);
      if (cached) {
        requestsRef.current = cached;
        setRequests(cached);
        setLoading(false);
      }
      const list = await listWorkRequests(token);
      const nextRequests = Array.isArray(list) ? list : list.requests || [];
      requestsRef.current = nextRequests;
      setRequests(nextRequests);
      await writeOfflineCache(requestsCacheKey, nextRequests);
      setRequestError(null);
    } catch (err: any) {
      // If backend indicates incomplete profile, route to the appropriate step
      const status = err?.response?.status;
      const message = err?.response?.data?.message || '';
      if (status === 400) {
        const v = validateProviderProfile(user);
        if (!v.ok) {
          if (v.next === 'services') {
            navigation.navigate('SPSelectServices', { mode: 'onboarding', initialSelected: user?.serviceProviderInfo?.services || [] });
          } else if (v.next === 'location') {
            navigation.navigate('LocationSelect');
          }
          setRequestError(err);
          return;
        }
        // If provider profile not found, start services step
        if (/provider profile not found/i.test(message)) {
          navigation.navigate('SPSelectServices', { mode: 'onboarding' });
          setRequestError(err);
          return;
        }
        // If location/radius not defined
        if (/location or radius not defined/i.test(message)) {
          navigation.navigate('LocationSelect');
          setRequestError(err);
          return;
        }
      }
      setRequestError(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClosedRequests = async () => {
    if (!token || !closedRequestsCacheKey) return;
    try {
      setClosedLoading(true);
      const cached = await readOfflineCache<any[]>(closedRequestsCacheKey);
      if (cached) setClosedRequests(cached);
      const list = await listWorkRequests(token, 'closed');
      const nextRequests = Array.isArray(list) ? list : list.requests || [];
      setClosedRequests(nextRequests);
      await writeOfflineCache(closedRequestsCacheKey, nextRequests);
      setClosedRequestsLoaded(true);
      setRequestError(null);
    } catch (err) {
      setRequestError(err);
    } finally {
      setClosedLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      // Guard: ensure provider profile completeness before loading data
      const v = validateProviderProfile(user);
      if (!v.ok) {
        if (v.next === 'services') {
          navigation.navigate('SPSelectServices', { mode: 'onboarding', initialSelected: user?.serviceProviderInfo?.services || [] });
        } else if (v.next === 'location') {
          navigation.navigate('LocationSelect');
        }
        return;
      }
      fetchRequests();
    }, [token, user, requestsCacheKey])
  );

  const updateRequestAcceptance = async (id: string, accepted: boolean) => {
    const nextRequests = requestsRef.current.map((request) => request.id === id
      ? { ...request, acceptedByProvider: accepted }
      : request);
    requestsRef.current = nextRequests;
    setRequests(nextRequests);
    if (requestsCacheKey) await writeOfflineCache(requestsCacheKey, nextRequests);
  };

  /** Express interest in a work request. */
  const handleAccept = async (item: any) => {
    if (!token || processingRequestIdsRef.current.has(item.id)) return;
    updateRequestProcessing(item.id, true);
    try {
      await acceptWorkRequest(token, item.id);
      setRequestError(null);
      await updateRequestAcceptance(item.id, true);
    } catch (err: any) {
      setRequestError(err);
    } finally {
      updateRequestProcessing(item.id, false);
    }
  };

  const confirmWithdraw = async (item: any) => {
    if (!token || processingRequestIdsRef.current.has(item.id)) return;
    updateRequestProcessing(item.id, true);
    try {
      await undoAccept(token, item.id);
      setRequestError(null);
      await updateRequestAcceptance(item.id, false);
    } catch (err: any) {
      setRequestError(err);
    } finally {
      updateRequestProcessing(item.id, false);
    }
  };

  const handleWithdraw = (item: any) => Alert.alert(
    t('spRequests.undoAcceptTitle'),
    t('spRequests.undoAcceptConfirmation'),
    [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('spRequests.undoAccept'), style: 'destructive', onPress: () => { void confirmWithdraw(item); } },
    ],
  );

  /**
   * Open directions from SP's base location to the work request location.
   * On iOS, tries Google Maps first, then falls back to Apple Maps.
   * On Android, uses Google Maps.
   */
  const handleNavigate = (item: any) => {
    try {
      const destLat = item.locationLat;
      const destLng = item.locationLng;
      if (destLat == null || destLng == null) {
        Alert.alert('Error', 'Work request location is not available.');
        return;
      }
      // If SP has a base location, use it as origin
      const originLat = user?.serviceProviderInfo?.location?.lat;
      const originLng = user?.serviceProviderInfo?.location?.lng;
      
      if (Platform.OS === 'ios') {
        // On iOS, try Google Maps first, then fall back to Apple Maps
        const googleMapsUrl = originLat != null && originLng != null
          ? `comgooglemaps://?saddr=${originLat},${originLng}&daddr=${destLat},${destLng}`
          : `comgooglemaps://?daddr=${destLat},${destLng}`;
        
        const appleMapsUrl = originLat != null && originLng != null
          ? `maps://maps.apple.com/?saddr=${originLat},${originLng}&daddr=${destLat},${destLng}&dirflg=d`
          : `maps://maps.apple.com/?daddr=${destLat},${destLng}`;
        
        Linking.openURL(googleMapsUrl).catch(() => {
          // If Google Maps not available, try Apple Maps
          Linking.openURL(appleMapsUrl).catch(() => {
            Alert.alert('Error', 'Unable to open maps application.');
          });
        });
      } else {
        // Use Google Maps on Android
        const mapsUrl = originLat != null && originLng != null
          ? `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`
          : `https://maps.google.com/?daddr=${destLat},${destLng}`;
        
        Linking.openURL(mapsUrl).catch(() => {
          Alert.alert('Error', 'Unable to open maps application.');
        });
      }
    } catch (err: any) {
      Alert.alert('Error', 'Failed to open directions.');
    }
  };

  /**
   * Determine whether the current user has already accepted a given request.
   */
  const isAcceptedByUser = (item: any) => {
    return item.acceptedByProvider;
  };

  /**
   * Derive a filtered list of requests based on the selected tab and
   * filter.  Sorting is performed such that accepted requests appear
   * below available ones when on the All tab.
   */
  const filteredRequests = useMemo(() => {
    let list = requests.slice();
    // Filter by accepted/unaccepted
    if (tab === 'accepted') {
      list = list.filter(item => isAcceptedByUser(item));
    }
    // Apply additional filters
    const now = new Date();
    list = list.filter(item => {
      // Filter by time: requested today
      if (filter === 'today') {
        const created = new Date(item.createdAt);
        const diff = now.getTime() - created.getTime();
        return diff < 24 * 60 * 60 * 1000;
      }
      // Filter by distance: within 3 km
      if (filter === 'within3') {
        if (!user?.serviceProviderInfo?.location) return false;
        const lat1 = user.serviceProviderInfo.location.lat;
        const lon1 = user.serviceProviderInfo.location.lng;
        const lat2 = item.locationLat;
        const lon2 = item.locationLng;
        if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return false;
        const d = getDistanceKm(lat1, lon1, lat2, lon2);
        return d <= 3;
      }
      return true;
    });
    // Sort: show most recent requests first
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  }, [requests, tab, filter, user]);

  useEffect(() => {
    if (!notificationRequestId) return;
    setHighlightedRequestId(notificationRequestId);
    const index = filteredRequests.findIndex((item) => item.id === notificationRequestId);
    if (index < 0) return;
    const timer = setTimeout(() => {
      listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.25 });
      navigation.setParams({ highlightedRequestId: undefined });
    }, 0);
    return () => clearTimeout(timer);
  }, [notificationRequestId, filteredRequests, navigation]);

  /**
   * Renders a single work request card.  The card appearance and
   * available actions depend on whether the provider has expressed interest.
   * Interested cards show a green status chip and a call action when the
   * customer has consented to share their phone number.
   * Available cards show an interest action, Navigate and Call actions.
   */
  const renderRequest = ({ item }: { item: any }) => {
    const isClosedRequest = tab === 'closed';
    const accepted = isAcceptedByUser(item);
    const canCallCustomer = !item.callDisabledReason && item.phoneConsent === true &&
      !!item.endUserPhone;
    const rateEndUserLabel = t('requestDetails.rateEndUserNamed', {
      name: item.endUserName || t('requestDetails.endUser'),
    });
    const highlighted = item.id === highlightedRequestId;
    const processing = processingRequestIds.has(item.id);
    const originalTitle = typeof item.title === 'string' ? item.title.trim() : '';
    const translatedTitle = titleTranslations.locale === lang
      ? titleTranslations.values[originalTitle] : undefined;
    const originalLocationName = typeof item.locationName === 'string' ? item.locationName.trim() : '';
    const translatedLocationName = locationTranslations.locale === lang
      ? locationTranslations.values[originalLocationName] : undefined;
    const showingOriginal = showOriginalTitles.has(item.id);
    const timeLabel = timeAgo(item.createdAt);
    // Fresh requests (under 2 hours old) get a "New" badge
    const isNew = !isClosedRequest &&
      !accepted && Date.now() - new Date(item.createdAt).getTime() < 2 * 60 * 60 * 1000;
    // Compute distance if provider location is available
    let distanceLabel: string | null = null;
    if (user?.serviceProviderInfo?.location) {
      const d = getDistanceKm(
        user.serviceProviderInfo.location.lat,
        user.serviceProviderInfo.location.lng,
        item.locationLat,
        item.locationLng
      );
      distanceLabel = d <= 1
        ? t('spRequests.withinOneKm') : t('spRequests.distanceAway', { distance: d.toFixed(1) });
    }

    return (
      <SwipeableRequestCard
        enabled={!isClosedRequest && !processing}
        onSwipeRight={accepted
          ? () => showToast(t('spRequests.alreadyAccepted'))
          : () => handleAccept(item)}
        onSwipeLeft={accepted 
          ? () => handleWithdraw(item) 
          : () => showToast(t('spRequests.notYetAccepted'))}>
      <View style={[
              styles.card,
              accepted && styles.cardAccepted,
              highlighted && styles.cardHighlighted,]}>
        {(isNew || accepted) && (
          <View style={styles.statusChips}>
            {isNew && (
              <View style={styles.newBadge}>
                <Text style={styles.newBadgeText}>{t('spRequests.newBadge')}</Text>
              </View>
            )}
            {accepted && (
              <View style={styles.acceptedChip}>
                <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                <Text style={styles.acceptedChipText}>{t(isClosedRequest ? 'spRequests.closedChip' : 'spRequests.acceptedChip')}</Text>
              </View>
            )}
          </View>
        )}
        {/* Service label and time/distance */}
        <View style={styles.cardHeader}>
          <ServiceIcon
            iconUrl={item.serviceIconUrl}
            color={item.serviceColor}
            circleSize={28}
            iconSize={20}
            style={styles.serviceIcon}/>
          <View style={{ flex: 1, marginLeft: spacing.sm }}>
            <Text style={styles.serviceName} numberOfLines={2}>
              {translatedTitle || originalTitle || item.serviceName}
            </Text>
            {!!translatedTitle && (
              <Text style={styles.originalTitleButtonText}
                onPress={() => setShowOriginalTitles((current) => {
                  const next = new Set(current);
                  if (showingOriginal) next.delete(item.id);
                  else next.add(item.id);
                  return next;
                })}
                accessibilityRole="button" accessibilityLabel='Show original title'>
                See Original
              </Text>
            )}
            {!!translatedTitle && showingOriginal && (
              <Text style={styles.originalTitle}>{originalTitle}</Text>
            )}
            {!!item.title?.trim() && (
              <Text style={styles.serviceCategory} numberOfLines={1}>{item.serviceName}</Text>
            )}
            <View style={styles.metaRow}>
              {!!distanceLabel && (
                <>
                  <Ionicons name="location-outline" size={13} color={colors.greyMuted} />
                  <Text style={styles.metaText}>{distanceLabel}</Text>
                  <View style={styles.metaDot} />
                </>
              )}
              <Ionicons name="time-outline" size={13} color={colors.greyMuted} />
              <Text style={styles.metaText}>{timeLabel}</Text>
              
            </View>
          </View>
        </View>
        {/* Location and end user */}
        <View style={styles.infoRow}>
          <Ionicons name="location-sharp" size={15} color={colors.grey} />
          <Text style={styles.infoText} numberOfLines={2}>{translatedLocationName || originalLocationName}</Text>
          {!isClosedRequest && (
            <TouchableOpacity
              onPress={() => handleNavigate(item)}
              hitSlop={6} style={styles.addressNavigateButton}
              accessibilityRole="button" accessibilityLabel={t('spRequests.navigate')}>
              <Ionicons name="navigate-outline" size={17} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
        {/* Tags */}
        {Array.isArray(item.tags) && item.tags.length > 0 && (
          <View style={styles.tagContainer}>
            {item.tags.slice(0, 3).map((tag: string) => (
              <View key={tag} style={styles.tagChip}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
        {!!item.endUserName && (
          <View style={styles.infoRow}>
            <ProfileAvatar picUrl={item.endUserPicUrl} profileName={item.endUserName} size={32} />
            <Text style={styles.infoTextMuted} numberOfLines={1}>{item.endUserName}</Text>
          </View>
        )}
        {/* Action buttons keep the same size in every state; unavailable
            actions use a neutral treatment while remaining tappable for context. */}
        {(!isClosedRequest || item.canRateEndUser) && <>
          <View style={styles.divider} />
          <View style={styles.actionRow}>
          {isClosedRequest ? (
            <ActionButton
              buttonIcon="star"
              buttonTitle={rateEndUserLabel}
              showRightArrow={false}
              buttonTitleColor={colors.white}
              backgroundColor={colors.primary}
              onPress={() => setRatingRequest(item)}
              style={styles.requestActions}
            />
          ) : (
          <>
          
          <ActionButton
            buttonIcon={accepted ? "checkmark-circle" : "checkmark-circle-outline"}
            buttonTitle={ t('spRequests.accept')}
            buttonTitleColor={colors.white}
            backgroundColor={accepted ? colors.greyMuted : colors.success}
            onPress={() => accepted ? handleWithdraw(item) : handleAccept(item)}
            loading={processing}
            style={styles.requestActions}/>
          
          <ActionButton
              buttonIcon={canCallCustomer ? 'call-outline' : 'lock-closed-outline'}
              buttonTitle={t('spRequests.call')}
              buttonTitleColor={canCallCustomer ? colors.white : colors.grey}
              backgroundColor={canCallCustomer ? colors.successDark : colors.greyLight}
              onPress={() => {
                if (canCallCustomer) {
                  void Linking.openURL(`tel:${item.endUserPhone}`); // this is safe because if phoneConsent is not true then BE does not even return the phone no.
                } else {
                  const messageKey = item.callDisabledReason === 'aadhaar_not_verified'
                    ? 'spRequests.aadhaarVerificationRequired'
                    : item.phoneConsent !== true
                      ? accepted ? 'spRequests.directCallNotAllowedAccepted' : 'spRequests.directCallNotAllowed'
                      :'spRequests.callUnavailable';
                  showToast(t(messageKey));
                }
              }}
              style={styles.requestActions}/>
          </>
          )}
          </View>
        </>}
      </View>
      </SwipeableRequestCard>
    );
  };

  const handleEndUserRatingSuccess = () => {
    if (!ratingRequest) return;
    setClosedRequests(current => current.map(request => request.id === ratingRequest.id
      ? { ...request, canRateEndUser: false }
      : request));
  };

  // Pull-to-refresh handler
  const onRefresh = async () => {
    if (!token || !requestsCacheKey) return;
    if (tab === 'closed') {
      setRefreshing(true);
      await fetchClosedRequests();
      setRefreshing(false);
      return;
    }
    try {
      setRefreshing(true);
      let latestRequests = await listWorkRequests(token);
      latestRequests = Array.isArray(latestRequests) ? latestRequests : latestRequests.requests || [];
      const newRequests = latestRequests.filter(
        (newReq: any) => !requestsRef.current.some((prevReq: any) => prevReq.id === newReq.id)
      );
      const updatedRequests = [...newRequests, ...requestsRef.current];
      requestsRef.current = updatedRequests;
      setRequests(updatedRequests);
      await writeOfflineCache(requestsCacheKey, latestRequests);
      setRequestError(null);
    } catch (err) {
      setRequestError(err);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading && requests.length === 0) {
    // First load: keep the header/chrome visible and show placeholder cards
    // instead of flashing a blank full-screen spinner.
    return (
      <View style={{ flex: 1 }}>
        <Header
          title="aasaanly"
          showBackButton={false}
          showNotification={true}
          showProfileButton={true}
          titleStyle={textStyles.brandLogo} />
        <View style={styles.container}>
          <SkeletonLoader count={4} />
        </View>
      </View>
    );
  }

  // Counts for segmented control
  const totalCount = requests.length;
  const acceptedCount = requests.filter(r => isAcceptedByUser(r)).length;
  const displayedRequests = tab === 'closed' ? closedRequests : filteredRequests;
  const selectedTabLabel = t(tab === 'all' ? 'spRequests.allTab'
    : tab === 'accepted' ? 'spRequests.acceptedTab' : 'spRequests.closedTab');
  const selectedFilterLabel = filterOptions.find(option => option.value === filter);

  const pageTopSection = (
    <View>
      <Text style={styles.pageTitle}>{t('spRequests.title')}</Text>
      <View onLayout={onControlsLayout}>
        <SegmentedTabs
          activeKey={tab}
          onChange={(key) => {
            const nextTab = key as 'all' | 'accepted' | 'closed';
            setTab(nextTab);
            if (nextTab === 'closed' && !closedRequestsLoaded && !closedLoading) fetchClosedRequests();
            listRef.current?.scrollToOffset({ offset: 0, animated: true });
          }}
          tabs={[
            { key: 'all', label: t('spRequests.allTab'), count: totalCount },
            { key: 'accepted', label: t('spRequests.acceptedTab'), count: acceptedCount },
            { key: 'closed', label: t('spRequests.closedTab'), count: closedRequestsLoaded ? closedRequests.length : undefined },
          ]}
        />
        {tab !== 'closed' && (
          <View style={styles.filterRow}>
            {filterOptions.map(({ value, labelKey, iconName }) => {
              const active = filter === value;
              return (
                <TouchableOpacity
                  key={value}
                  onPress={() => setFilter(active ? 'all' : value)}
                  activeOpacity={0.8}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  accessibilityRole="button" accessibilityState={{ selected: active }}>
                    <Ionicons name={iconName} size={14} color={active ? colors.primary : colors.grey} style={{ marginRight: 5 }}/>
                    <Text style={[styles.filterLabel, active && { color: colors.primary }]}>{t(labelKey)}</Text>
                  {active && (
                    <Ionicons name="close" size={14} color={colors.primary} style={{ marginLeft: 5 }} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
      {/* Loading indicator when few requests are available */}
      <View style={styles.loadingRow}>
        {loading && requests.length > 0 && (
          <Spinner size="small" color={colors.primary} style={{ marginBottom: spacing.sm }} />
        )}
      </View>
    </View>
  );

  const pageEmptyContent = tab === 'closed' && closedLoading && closedRequests.length === 0 ? (
    <SkeletonLoader count={4} />
  ) : (
    <EmptyState
      icon="briefcase-outline"
      title={t(tab === 'closed' ? 'spRequests.emptyClosed' : tab === 'accepted' ? 'spRequests.emptyAccepted' : 'spRequests.empty')}
      description={t(tab === 'closed' ? 'spRequests.emptyClosedHint' : tab === 'accepted' ? 'spRequests.emptyHintAccepted' : 'spRequests.emptyHint')}
    />
  );

  return (
    <View style={{ flex: 1 }}>
      <Header
        title="aasaanly"
        showBackButton={false}
        showNotification={true}
        showProfileButton={true}
        keepTitleCenterAligned={true}
        titleStyle={textStyles.brandLogo}/>
        
      {playVoiceGuide && (
        <VoiceGuide message={t('voiceGuide.providerProfileCreated')} language={lang}
          autoPlayOnce showReplay={false} />
      )}
      <View style={styles.container}>
        <FlatList
          ref={listRef}
          data={displayedRequests}
          keyExtractor={(item: any) => item.id}
          renderItem={renderRequest}
          ListHeaderComponent={pageTopSection}
          ListEmptyComponent={pageEmptyContent}
          onScrollToIndexFailed={({ index, averageItemLength }) => {
            listRef.current?.scrollToOffset({
              offset: Math.max(0, averageItemLength * index),
              animated: true,
            });
          }}
          onScroll={onScroll}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xl * 3 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
              title={refreshing ? t('spRequests.fetchingLatest') : ''}
              titleColor={colors.primary}
            />
          }
        />
        {showStickyControls && (
          <TouchableOpacity
            style={styles.stickyControls}
            onPress={() => listRef.current?.scrollToOffset({ offset: 0, animated: true })}
            activeOpacity={0.8}
            accessibilityRole="button">
            <Ionicons name="options-outline" size={17} color={colors.primary} />
            <Text style={styles.selectionSummaryText} numberOfLines={1}>
              {selectedTabLabel} {t('spRequests.work')}
              {tab !== 'closed' && selectedFilterLabel ? ` · ${t(selectedFilterLabel.labelKey)}` : ''}
            </Text>
            <Ionicons name="chevron-up" size={16} color={colors.grey} />
          </TouchableOpacity>
        )}
        {/* Pro banner */}
        {showProBanner && (
          <UpgradeProBanner
            variant="compact"
            onPress={() => navigation.navigate('Subscription')}
            onClose={() => setShowProBanner(false)}
          />
        )}
        <ErrorBanner error={requestError} onRetry={tab === 'closed' ? fetchClosedRequests : fetchRequests} />
        <RateAndReviewModal
          mode="endUser"
          visible={!!ratingRequest}
          request={ratingRequest}
          token={token}
          onClose={() => setRatingRequest(null)}
          onSuccess={handleEndUserRatingSuccess}
        />
        {/* Safe area overlay to prevent content overlap with device buttons */}
        <SafeBottomBanner />
      </View>
    </View>
  );
};

// Styles extracted to a StyleSheet for clarity.  Colours and spacing come
// from the theme to ensure consistency across screens.
const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  pageTitle: {
    margin: spacing.md,
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.dark,
  },
  loadingRow: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  // --- Filter chips ---
  filterRow: {
    flexDirection: 'row',
    margin: spacing.sm,
    marginTop: spacing.md
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.greyBorder,
    marginRight: spacing.sm,
    backgroundColor: colors.card,
  },
  filterChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  filterLabel: {
    fontSize: 13,
    color: colors.dark,
    fontWeight: '600',
  },
  stickyControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    zIndex: 10,
    elevation: 3,
    backgroundColor: colors.background,
  },
  selectionSummaryText: {
    flex: 1,
    marginHorizontal: spacing.sm,
    color: colors.grey,
    fontFamily: 'Inter-SemiBold',
    fontSize: 13,
  },
  // --- Request cards ---
  card: {
    ...surfaces.card,
    padding: spacing.md,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.md,
    position: 'relative',
  },
  cardAccepted: {
    borderColor: '#bbf7d0',
  },
  cardHighlighted: {
    borderColor: colors.warning,
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  statusChips: {
    position: 'absolute',
    top: -9,
    right: spacing.md,
    zIndex: 1,
    elevation: 1,
  },
  serviceIcon: {
    alignSelf: 'flex-start',
    marginBottom: 0,
    marginTop: 2,
  },
  serviceName: {
    fontSize: 16,
    fontFamily: 'Inter-Bold',
    color: colors.dark,
    flexShrink: 1,
  },
  originalTitleButtonText: {
    fontSize: 11,
    fontFamily: 'Inter',
    color: colors.greyMuted,
    textDecorationLine: 'underline',
  },
  originalTitle: {
    marginTop: 2,
    fontSize: 12,
    fontFamily: 'Inter',
    color: colors.grey,
  },
  serviceCategory: {
    marginTop: 2,
    fontSize: 13,
    fontFamily: 'Inter',
    color: colors.grey,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  metaText: {
    fontSize: 12,
    fontFamily: 'Inter',
    color: colors.grey,
    marginLeft: 4,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.greyMuted,
    marginHorizontal: 6,
  },
  newBadge: {
    alignItems: 'center',
    backgroundColor: colors.warningLight,
    borderColor: colors.warning,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  newBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.dark,
  },
  acceptedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  acceptedChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.success,
    marginLeft: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: colors.dark,
    marginLeft: 6,
  },
  addressNavigateButton: {
    width: 36,
    height: 36,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
    backgroundColor: colors.successLight
  },
  infoTextMuted: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter',
    color: colors.grey,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
  },
  tagChip: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  tagText: {
    fontSize: 12,
    fontFamily: 'Inter',
    color: colors.dark,
  },
  divider: {
    height: 1,
    backgroundColor: colors.greyLight,
    marginVertical: spacing.xs,
  },
  // --- Action buttons (CTAs) ---
  // Every CTA shares one fixed shape; state changes swap colours only,
  // never dimensions, so buttons look consistent across cards/states.
  actionRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  // Spacing-only; the button shape itself now comes from ActionButton.
  requestActions: {
    marginRight: spacing.sm,
    paddingLeft: spacing.mdPlus,
    minWidth: 135,
  },
});

export default SPWorkRequestsScreen;