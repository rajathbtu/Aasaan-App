import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { boostWorkRequest } from '../api';
import { createBoostPaymentOptions, verifyBoostPayment } from '../api/razorpay';
import { RazorpayWebPaymentOptions, RazorpayWebResponse } from '../api/razorpayWeb';
import RazorpayWebView from '../components/RazorpayWebView';
import { useAuth } from '../contexts/AuthContext';
import { colors, spacing, radius } from '../theme';
import type { ThemeColors, ThemeSurfaces } from '../theme';
import { useI18n } from '../i18n';
import Header from '../components/Header';
import InfoBanner from '../components/InfoBanner';
import ActionButton from '../components/ActionButton';
import WorkRequestCard from '../components/WorkRequestCard';
import { useThemeStyles } from '../contexts/ThemeContext';
import type { RootNav, RootParamList } from '../navigation/types';

const MONEY_PRICE_INR = 100;
const CREDIT_COST = 100;

const BoostRequestScreen: React.FC = () => {
  const { colors, styles } = useThemeStyles(createStyles);
  const navigation = useNavigation<RootNav>();
  const route = useRoute<RouteProp<RootParamList, 'BoostRequest'>>();
  const { request } = route.params || {};
  const { token, user, refreshUser } = useAuth();
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState<'money' | 'credits'>('money');
  const [showPaymentWebView, setShowPaymentWebView] = useState(false);
  const [paymentOptions, setPaymentOptions] = useState<RazorpayWebPaymentOptions | null>(null);
  const [currentRequestId, setCurrentRequestId] = useState<string>('');

  const credits = user?.creditPoints ?? 0;
  const hasEnoughCredits = credits >= CREDIT_COST;

  const handleBoost = async (useCredits: boolean) => {
    if (!token || !request) return;
    
    setLoading(true);
    
    try {
      if (useCredits) {
        // Use existing credit-based flow
        await boostWorkRequest(token, request.id, useCredits);
        await refreshUser();
        Alert.alert(t('common.success'), t('boostRequest.successDesc'));
        navigation.navigate('Main', { screen: 'MyRequests' });
      } else {
        // Use Razorpay payment flow with WebView
        const userDetails = {
          email: '', // Email not available in current User model
          contact: user?.phone || user?.phoneNumber || '',
          name: user?.name || '',
        };

        try {
          const { orderData, paymentOptions: options } = await createBoostPaymentOptions(
            token, 
            request.id, 
            userDetails
          );
          
          setPaymentOptions(options);
          setCurrentRequestId(request.id);
          setShowPaymentWebView(true);
        } catch (err: any) {
          console.error('Error creating payment options:', err);
          Alert.alert(t('common.error'), err.message || t('boostRequest.errorBoostFailed'));
        }
      }
    } catch (err: any) {
      console.error('Boost payment error:', err);
      
      // Handle Razorpay specific errors
      if (err.code) {
        switch (err.code) {
          case 'BAD_REQUEST_ERROR':
            Alert.alert(t('common.error'), t('payment.badRequest'));
            break;
          case 'GATEWAY_ERROR':
            Alert.alert(t('common.error'), t('payment.gatewayError'));
            break;
          case 'NETWORK_ERROR':
            Alert.alert(t('common.error'), t('payment.networkError'));
            break;
          case 'SERVER_ERROR':
            Alert.alert(t('common.error'), t('payment.serverError'));
            break;
          default:
            Alert.alert(t('common.error'), err.description || t('boostRequest.errorBoostFailed'));
        }
      } else {
        Alert.alert(t('common.error'), err.message || t('boostRequest.errorBoostFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (response: RazorpayWebResponse) => {
    if (!token) return;
    
    setShowPaymentWebView(false);
    setLoading(true);
    
    try {
      const verificationData = {
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
        requestId: currentRequestId,
      };

      const verificationResult = await verifyBoostPayment(token, verificationData);
      
      if (verificationResult.success) {
        await refreshUser();
        Alert.alert(
          t('common.success'), 
          t('boostRequest.paymentSuccessDesc'),
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('Main', { screen: 'MyRequests' })
            }
          ]
        );
      } else {
        Alert.alert(t('common.error'), t('boostRequest.paymentFailedDesc'));
      }
    } catch (err: any) {
      console.error('Payment verification error:', err);
      Alert.alert(t('common.error'), err.message || t('boostRequest.paymentFailedDesc'));
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentError = (error: any) => {
    setShowPaymentWebView(false);
    console.error('Razorpay payment error:', error);
    
    // Handle Razorpay specific errors
    if (error.code) {
      switch (error.code) {
        case 'BAD_REQUEST_ERROR':
          Alert.alert(t('common.error'), t('payment.badRequest'));
          break;
        case 'GATEWAY_ERROR':
          Alert.alert(t('common.error'), t('payment.gatewayError'));
          break;
        case 'NETWORK_ERROR':
          Alert.alert(t('common.error'), t('payment.networkError'));
          break;
        case 'SERVER_ERROR':
          Alert.alert(t('common.error'), t('payment.serverError'));
          break;
        default:
          Alert.alert(t('common.error'), error.description || t('boostRequest.errorBoostFailed'));
      }
    } else {
      Alert.alert(t('common.error'), error.description || error.message || t('boostRequest.errorBoostFailed'));
    }
  };

  const handlePaymentCancel = () => {
    setShowPaymentWebView(false);
    // User cancelled payment, no need to show error
  };

  if (!request) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>{t('boostRequest.notFound')}</Text>
      </View>
    );
  }

  const alreadyBoosted = !!request.boosted;

  return (
    <View style={{ flex: 1, backgroundColor: colors.light }}>
      <Header title={t('boostRequest.title')} showBackButton={true} showNotification={false} />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl + 40 }}>
        <WorkRequestCard
          request={request}
          containerStyle={{ marginHorizontal: 0, marginBottom: spacing.lg }}
        />

        {/* Already boosted banner */}
        {alreadyBoosted && (
          <InfoBanner
            message={t('boostRequest.alreadyBoosted')}
            style={{ marginBottom: spacing.lg }}
          />
        )}

        {/* Boost Benefits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('boostRequest.benefitsTitle')}</Text>
          <View style={styles.benefitRow}>
            <Ionicons name="arrow-up-circle" size={18} color={colors.primary} style={{ marginRight: spacing.sm }} />
            <Text style={styles.benefitText}>{t('boostRequest.benefitVisibility')}</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="trophy" size={18} color={colors.primary} style={{ marginRight: spacing.sm }} />
            <Text style={styles.benefitText}>{t('boostRequest.benefitPriority')}</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="alert" size={18} color={colors.primary} style={{ marginRight: spacing.sm }} />
            <Text style={styles.benefitText}>{t('boostRequest.benefitUrgentBadge')}</Text>
          </View>
        </View>

        {/* Payment Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('boostRequest.paymentTitle')}</Text>
          <TouchableOpacity
            style={[styles.optionCard, selectedOption === 'money' && styles.optionCardSelected]}
            onPress={() => setSelectedOption('money')}
            disabled={alreadyBoosted}
          >
            <View style={styles.optionRow}>
              <View style={styles.optionRadioOuter}>
                {selectedOption === 'money' && <View style={styles.optionRadioInner} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionTitle}>{t('boostRequest.payWithMoney')}</Text>
                <Text style={styles.optionSubtitle}>{t('boostRequest.moneySubtitle')}</Text>
              </View>
              <Text style={styles.optionPrice}>₹{MONEY_PRICE_INR}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.optionCard, selectedOption === 'credits' && styles.optionCardSelected, !hasEnoughCredits && { opacity: 0.6 }]}
            onPress={() => setSelectedOption('credits')}
            disabled={!hasEnoughCredits || alreadyBoosted}
          >
            <View style={styles.optionRow}>
              <View style={styles.optionRadioOuter}>
                {selectedOption === 'credits' && <View style={styles.optionRadioInner} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.optionTitle}>{t('boostRequest.useCredits')}</Text>
                <Text style={styles.optionSubtitle}>{t('boostRequest.balance', { points: credits })}</Text>
                {!hasEnoughCredits && (
                  <Text style={[styles.optionSubtitle, { color: colors.error }]}>{t('boostRequest.needMore', { diff: CREDIT_COST - credits })}</Text>
                )}
              </View>
              <Text style={styles.optionPrice}>{CREDIT_COST} points</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Call to Action */}
        <ActionButton
          fullWidth
          buttonTitle={
            alreadyBoosted
              ? t('boostRequest.ctaAlreadyBoosted')
              : selectedOption === 'credits'
              ? t('boostRequest.ctaUseCredits')
              : t('boostRequest.ctaPay', { price: MONEY_PRICE_INR })
          }
          buttonTitleColor={alreadyBoosted ? colors.dark : colors.white}
          backgroundColor={alreadyBoosted ? colors.greyLight : colors.primary}
          onPress={() => handleBoost(selectedOption === 'credits')}
          loading={loading}
          disabled={loading || (selectedOption === 'credits' && !hasEnoughCredits) || alreadyBoosted}
          style={styles.ctaButton}
        />
      </ScrollView>

      {/* Razorpay WebView for payments */}
      {paymentOptions && (
        <RazorpayWebView
          visible={showPaymentWebView}
          options={paymentOptions}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
          onCancel={handlePaymentCancel}
        />
      )}
    </View>
  );
};

const createStyles = (colors: ThemeColors, surfaces: ThemeSurfaces) => StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.light,
  },
  emptyText: {
    fontSize: 18,
    color: colors.dark,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: spacing.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  benefitText: {
    fontSize: 14,
    color: colors.grey,
    flex: 1,
  },
  optionCard: {
    borderWidth: 1,
    borderColor: colors.greyLight,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.card,
  },
  optionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionRadioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  optionRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
  },
  optionSubtitle: {
    fontSize: 12,
    color: colors.grey,
  },
  optionPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  ctaButton: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
});

export default BoostRequestScreen;