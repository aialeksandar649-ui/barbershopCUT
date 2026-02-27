import Constants from 'expo-constants';

export type PushSetupState = {
  permissionsGranted: boolean;
  tokenSynced: boolean;
  subscriptionSynced: boolean;
  pushToken: string | null;
  error: string | null;
};

/** expo-notifications may be unavailable in Expo Go (SDK 53+). */
function canUseNotifications(): boolean {
  if (Constants.appOwnership === 'expo') return false;
  try {
    require('expo-notifications');
    return true;
  } catch {
    return false;
  }
}

/**
 * Requests notification permissions and returns the setup state.
 */
export async function setupPushNotifications(): Promise<PushSetupState> {
  const state: PushSetupState = {
    permissionsGranted: false,
    tokenSynced: false,
    subscriptionSynced: false,
    pushToken: null,
    error: null,
  };

  if (!canUseNotifications()) {
    state.error = 'expo_go';
    return state;
  }
  const Notifications = require('expo-notifications');

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    state.permissionsGranted = finalStatus === 'granted';

    if (finalStatus !== 'granted') {
      return state;
    }

    // Get Expo push token (requires projectId in app config for EAS)
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (projectId) {
      try {
        const tokenData = await Notifications.getExpoPushTokenAsync({
          projectId,
        });
        state.pushToken = tokenData.data;
        state.tokenSynced = !!state.pushToken;
        state.subscriptionSynced = !!state.pushToken;
      } catch (e) {
        state.error = 'token_failed';
      }
    } else {
      state.tokenSynced = false;
      state.subscriptionSynced = false;
    }

    return state;
  } catch (e) {
    state.error = 'setup_failed';
    return state;
  }
}

/**
 * Sends a test notification. Uses local immediate notification when available.
 * Falls back to Expo Push API when we have a push token.
 */
export async function sendTestNotification(
  pushToken: string | null
): Promise<{ success: boolean; error?: string }> {
  const Notifications = canUseNotifications() ? require('expo-notifications') : null;
  if (!Notifications) {
    return { success: false, error: 'expo_go' };
  }

  try {
    // Local immediate notification (trigger: null = deliver now)
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'CUT',
        body: 'Test notifikacija – sve radi ispravno!',
        sound: true,
      },
      trigger: null,
    });

    if (id) {
      return { success: true };
    }

    // Fallback: send via Expo Push API if we have token
    if (pushToken) {
      const res = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          to: pushToken,
          title: 'CUT',
          body: 'Test notifikacija – sve radi ispravno!',
          sound: 'default',
        }),
      });

      const data = await res.json();
      const ticket = Array.isArray(data.data) ? data.data[0] : data.data;
      if (ticket?.status === 'ok') {
        return { success: true };
      }
      return { success: false, error: ticket?.message ?? 'push_failed' };
    }

    return { success: false, error: 'no_token' };
  } catch (e) {
    return { success: false, error: 'send_failed' };
  }
}
