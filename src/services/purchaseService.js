import Purchases from 'react-native-purchases';
import { Platform } from 'react-native';

const API_KEYS = {
  apple: 'goog_EXAMPLE_APPLE_KEY', // Substitua pela sua chave do RevenueCat
  google: 'goog_EXAMPLE_GOOGLE_KEY', // Substitua pela sua chave do RevenueCat
};

export const setupPurchases = async (userId) => {
  try {
    if (Platform.OS === 'ios') {
      await Purchases.configure({ apiKey: API_KEYS.apple, appUserID: userId });
    } else {
      await Purchases.configure({ apiKey: API_KEYS.google, appUserID: userId });
    }
  } catch (error) {
    console.error('Erro ao configurar RevenueCat:', error);
  }
};

export const getOfferings = async () => {
  try {
    const offerings = await Purchases.getOfferings();
    if (offerings.current !== null) {
      return offerings.current.availablePackages;
    }
    return [];
  } catch (error) {
    console.error('Erro ao buscar planos:', error);
    return [];
  }
};

export const purchasePackage = async (pack) => {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pack);
    if (typeof customerInfo.entitlements.active['premium'] !== 'undefined') {
      // Usuário agora é premium
      return true;
    }
    return false;
  } catch (error) {
    if (!error.userCancelled) {
      console.error('Erro na compra:', error);
    }
    return false;
  }
};

export const checkPremiumStatus = async () => {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return typeof customerInfo.entitlements.active['premium'] !== 'undefined';
  } catch (error) {
    return false;
  }
};
