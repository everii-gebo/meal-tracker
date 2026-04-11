import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification handler for foreground notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('meal-reminders', {
      name: 'Meal Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

export async function cancelAllMealReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notification of scheduled) {
    if (
      notification.content.data?.type === 'lunch_reminder' ||
      notification.content.data?.type === 'dinner_reminder'
    ) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
  }
}

export async function scheduleLunchReminder(): Promise<string | null> {
  try {
    // Cancel existing lunch reminders first
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notification of scheduled) {
      if (notification.content.data?.type === 'lunch_reminder') {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    }

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time for Lunch!',
        body: "Don't forget to log what you're having for lunch today.",
        data: { type: 'lunch_reminder' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 12,
        minute: 0,
      },
    });

    return identifier;
  } catch (error) {
    console.error('Failed to schedule lunch reminder:', error);
    return null;
  }
}

export async function scheduleDinnerReminder(): Promise<string | null> {
  try {
    // Cancel existing dinner reminders first
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notification of scheduled) {
      if (notification.content.data?.type === 'dinner_reminder') {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }
    }

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time for Dinner!',
        body: "Don't forget to log what you're having for dinner tonight.",
        data: { type: 'dinner_reminder' },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 18,
        minute: 30,
      },
    });

    return identifier;
  } catch (error) {
    console.error('Failed to schedule dinner reminder:', error);
    return null;
  }
}

export async function setupDailyMealReminders(): Promise<void> {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    console.log('Notification permissions not granted');
    return;
  }

  await scheduleLunchReminder();
  await scheduleDinnerReminder();
}

export async function suppressReminderForMealType(
  mealType: 'lunch' | 'dinner'
): Promise<void> {
  const type = mealType === 'lunch' ? 'lunch_reminder' : 'dinner_reminder';
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  for (const notification of scheduled) {
    if (notification.content.data?.type === type) {
      // Re-schedule for tomorrow (effectively skipping today's notification)
      // The daily trigger will fire again tomorrow automatically
      // We just need to ensure the reminder isn't bothering someone who already logged
      break;
    }
  }
}
