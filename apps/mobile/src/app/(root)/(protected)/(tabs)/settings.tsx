import { Env } from '@env';
import { useRouter } from 'expo-router';
import {
  Alert,
  Linking,
  Platform,
  ScrollView,
  Share,
  View,
} from 'react-native';
import { useColorScheme } from 'react-native-css-interop';

import { colors, FocusAwareStatusBar, handleError } from '@/components/ui';
import {
  Github,
  Rate,
  Share as ShareIcon,
  Support,
  Website,
} from '@/components/ui/icons';
import { useAuth } from '@/features/authentication/services';
import { quickActionsManager } from '@/features/quick-actions';
import { Item } from '@/features/settings/ui/item';
import { ItemsContainer } from '@/features/settings/ui/items-container';
import { LanguageItem } from '@/features/settings/ui/language-item';
import { NotificationItem } from '@/features/settings/ui/notification-item';
import { ThemeItem } from '@/features/settings/ui/theme-item';
import { translate } from '@/lib';

export default function Settings() {
  const { signOut } = useAuth();
  const { colorScheme } = useColorScheme();
  const router = useRouter();
  const iconColor =
    colorScheme === 'dark' ? colors.neutral[400] : colors.neutral[500];

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      handleError(error, {
        feature: 'settings.sign_out',
        fallbackMessage: translate('settings.alerts.sign_out_failed'),
        toast: false,
      });
    }
  };

  // App Settings Handlers
  const handleShareApp = async () => {
    try {
      const shareContent = {
        message: `Check out ${Env.NAME}! ${Platform.select({
          ios:
            Env.APP_STORE_URL ||
            translate('settings.share_messages.ios_fallback'),
          android:
            Env.GOOGLE_PLAY_URL ||
            translate('settings.share_messages.android_fallback'),
          default:
            Env.WEBSITE_URL ||
            translate('settings.share_messages.default_fallback'),
        })}`,
        url: Platform.select({
          ios: Env.APP_STORE_URL,
          android: Env.GOOGLE_PLAY_URL,
          default: Env.WEBSITE_URL,
        }),
      };

      await Share.share(shareContent);
    } catch (error) {
      handleError(error, {
        feature: 'settings.share',
        fallbackMessage: translate('settings.alerts.share_failed'),
        toast: false,
      });
      Alert.alert(
        translate('common.error'),
        translate('settings.alerts.share_failed'),
      );
    }
  };

  const handleRateApp = async () => {
    try {
      const storeUrl = Platform.select({
        ios: Env.APP_STORE_URL,
        android: Env.GOOGLE_PLAY_URL,
        default: Env.WEBSITE_URL,
      });

      if (storeUrl && (await Linking.canOpenURL(storeUrl))) {
        await Linking.openURL(storeUrl);
      } else {
        Alert.alert(
          translate('common.error'),
          translate('settings.alerts.store_not_available'),
        );
      }
    } catch (error) {
      handleError(error, {
        feature: 'settings.rate',
        fallbackMessage: translate('settings.alerts.store_open_failed'),
        toast: false,
      });
      Alert.alert(
        translate('common.error'),
        translate('settings.alerts.store_open_failed'),
      );
    }
  };

  const handleContactSupport = async () => {
    try {
      // Try email first
      if (Env.SUPPORT_EMAIL) {
        const emailUrl = `mailto:${Env.SUPPORT_EMAIL}?subject=Support Request for ${Env.NAME}`;
        if (await Linking.canOpenURL(emailUrl)) {
          await Linking.openURL(emailUrl);
          return;
        }
      }

      // Fallback to support URL
      if (Env.SUPPORT_URL && (await Linking.canOpenURL(Env.SUPPORT_URL))) {
        await Linking.openURL(Env.SUPPORT_URL);
      } else {
        Alert.alert(
          translate('settings.support'),
          translate('settings.alerts.support_fallback'),
        );
      }
    } catch (error) {
      handleError(error, {
        feature: 'settings.support',
        fallbackMessage: translate('settings.alerts.support_failed'),
        toast: false,
      });
      Alert.alert(
        translate('common.error'),
        translate('settings.alerts.support_failed'),
      );
    }
  };

  const handleVisitWebsite = async () => {
    try {
      if (Env.WEBSITE_URL && (await Linking.canOpenURL(Env.WEBSITE_URL))) {
        await Linking.openURL(Env.WEBSITE_URL);
      } else {
        Alert.alert(
          translate('common.error'),
          translate('settings.alerts.website_not_available'),
        );
      }
    } catch (error) {
      handleError(error, {
        feature: 'settings.website',
        fallbackMessage: translate('settings.alerts.website_failed'),
        toast: false,
      });
      Alert.alert(
        translate('common.error'),
        translate('settings.alerts.website_failed'),
      );
    }
  };

  const handlePrivacyPolicy = async () => {
    try {
      if (
        Env.PRIVACY_POLICY_URL &&
        (await Linking.canOpenURL(Env.PRIVACY_POLICY_URL))
      ) {
        await Linking.openURL(Env.PRIVACY_POLICY_URL);
      } else {
        Alert.alert(
          translate('common.error'),
          translate('settings.alerts.privacy_not_available'),
        );
      }
    } catch (error) {
      handleError(error, {
        feature: 'settings.privacy',
        fallbackMessage: translate('settings.alerts.privacy_failed'),
        toast: false,
      });
      Alert.alert(
        translate('common.error'),
        translate('settings.alerts.privacy_failed'),
      );
    }
  };

  const handleTermsOfService = async () => {
    try {
      if (
        Env.TERMS_OF_SERVICE_URL &&
        (await Linking.canOpenURL(Env.TERMS_OF_SERVICE_URL))
      ) {
        await Linking.openURL(Env.TERMS_OF_SERVICE_URL);
      } else {
        Alert.alert(
          translate('common.error'),
          translate('settings.alerts.terms_not_available'),
        );
      }
    } catch (error) {
      handleError(error, {
        feature: 'settings.terms',
        fallbackMessage: translate('settings.alerts.terms_failed'),
        toast: false,
      });
      Alert.alert(
        translate('common.error'),
        translate('settings.alerts.terms_failed'),
      );
    }
  };

  // Quick Actions Handlers
  const handleSetDefaultQuickActions = async () => {
    try {
      await quickActionsManager.resetToDefaults();
      Alert.alert(
        translate('common.success'),
        translate('settings.alerts.quick_actions_default_success'),
      );
    } catch (error) {
      handleError(error, {
        feature: 'settings.quick_actions.default',
        fallbackMessage: translate(
          'settings.alerts.quick_actions_default_failed',
        ),
        toast: false,
      });
      Alert.alert(
        translate('common.error'),
        translate('settings.alerts.quick_actions_default_failed'),
      );
    }
  };

  const handleSetFeatureQuickActions = async () => {
    try {
      await quickActionsManager.setFeatureActions();
      Alert.alert(
        translate('common.success'),
        translate('settings.alerts.quick_actions_feature_success'),
      );
    } catch (error) {
      handleError(error, {
        feature: 'settings.quick_actions.feature',
        fallbackMessage: translate(
          'settings.alerts.quick_actions_feature_failed',
        ),
        toast: false,
      });
      Alert.alert(
        translate('common.error'),
        translate('settings.alerts.quick_actions_feature_failed'),
      );
    }
  };

  return (
    <>
      <FocusAwareStatusBar />
      <ScrollView
        className="bg-background"
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24 }}
      >
        <View className="flex-1">
          <ItemsContainer title="settings.generale">
            <LanguageItem />
            <ThemeItem />
            <NotificationItem />
          </ItemsContainer>
          {Env.APP_ENV === 'local' && (
            <ItemsContainer title="quick_actions.title">
              <Item
                text="quick_actions.set_default_actions"
                onPress={handleSetDefaultQuickActions}
              />
              <Item
                text="quick_actions.set_feature_actions"
                onPress={handleSetFeatureQuickActions}
              />
              <Item
                text="quick_actions.demo_title"
                onPress={() => router.push('/quick-actions-demo')}
              />
            </ItemsContainer>
          )}

          <ItemsContainer title="settings.about">
            <Item text="settings.app_name" value={Env.NAME} />
            <Item text="settings.version" value={Env.VERSION} />
          </ItemsContainer>

          <ItemsContainer title="settings.support_us">
            <Item
              text="settings.share"
              icon={<ShareIcon color={iconColor} />}
              onPress={handleShareApp}
            />
            <Item
              text="settings.rate"
              icon={<Rate color={iconColor} />}
              onPress={handleRateApp}
            />
            <Item
              text="settings.support"
              icon={<Support color={iconColor} />}
              onPress={handleContactSupport}
            />
          </ItemsContainer>

          <ItemsContainer title="settings.links">
            <Item text="settings.privacy" onPress={handlePrivacyPolicy} />
            <Item text="settings.terms" onPress={handleTermsOfService} />
            <Item
              text="settings.github"
              icon={<Github color={iconColor} />}
              onPress={() => {}}
            />
            <Item
              text="settings.website"
              icon={<Website color={iconColor} />}
              onPress={handleVisitWebsite}
            />
          </ItemsContainer>

          <View className="my-8">
            <ItemsContainer>
              <Item text="settings.logout" onPress={handleSignOut} />
            </ItemsContainer>
          </View>
        </View>
      </ScrollView>
    </>
  );
}
