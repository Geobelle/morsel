import * as Notifications from "expo-notifications";

const SHOPPING_REMINDER_ID = "shopping-reminder";

export const enableShoppingReminders = async () => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return false;
  }

  // Avoid scheduling duplicate reminders
  await disableShoppingReminders();

  await Notifications.scheduleNotificationAsync({
    identifier: SHOPPING_REMINDER_ID,
    content: {
      title: "Time to check your shopping list 🛒",
      body: "Take a look at the items you need for your next meal.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 10,
      minute: 0,
    },
  });

  return true;
};

export const isShoppingReminderScheduled = async () => {
  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  return scheduledNotifications.some(
    (notification) => notification.identifier === SHOPPING_REMINDER_ID,
  );
};

export const disableShoppingReminders = async () => {
  await Notifications.cancelScheduledNotificationAsync(SHOPPING_REMINDER_ID);
};

const MEAL_PLANNING_REMINDER_ID = "meal-planning-reminder";

export const enableMealPlanningReminders = async () => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    return false;
  }

  await disableMealPlanningReminders();

  await Notifications.scheduleNotificationAsync({
    identifier: MEAL_PLANNING_REMINDER_ID,
    content: {
      title: "Plan your meals 🍽️",
      body: "Take a moment to plan your upcoming meals with Morsel.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 18,
      minute: 0,
    },
  });

  return true;
};

export const disableMealPlanningReminders = async () => {
  await Notifications.cancelScheduledNotificationAsync(
    MEAL_PLANNING_REMINDER_ID,
  );
};

export const isMealPlanningReminderScheduled = async () => {
  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  return scheduledNotifications.some(
    (notification) => notification.identifier === MEAL_PLANNING_REMINDER_ID,
  );
};
