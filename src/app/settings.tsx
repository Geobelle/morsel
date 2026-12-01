import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";

import { useApi } from "@/lib/api";
import { useClerk, useUser } from "@clerk/expo";
import { router, type Href } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ConfirmModal from "../../components/ConfirmModal";
import { icons } from "../../constants/icons";
import {
  disableMealPlanningReminders,
  disableShoppingReminders,
  enableMealPlanningReminders,
  enableShoppingReminders,
  isMealPlanningReminderScheduled,
  isShoppingReminderScheduled,
} from "../../utils/shoppingReminder";

const SettingsPage = () => {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [signOutError, setSignOutError] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [name, setName] = useState(user?.fullName || "");
  const [shoppingRemindersEnabled, setShoppingRemindersEnabled] =
    useState(false);
  const [mealPlanningRemindersEnabled, setMealPlanningRemindersEnabled] =
    useState(false);
  const { request } = useApi();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handleSaveName = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }

    try {
      const [firstName, ...lastNames] = name.trim().split(/\s+/);

      await user?.update({
        firstName,
        lastName: lastNames.join(" "),
      });

      setIsEditingName(false);
      Alert.alert("Success", "Your name has been updated.");
    } catch (error) {
      console.error("Name update error:", error);
      Alert.alert("Error", "Unable to update your name. Please try again.");
    }
  };

  const handleShoppingReminderToggle = async () => {
    try {
      if (shoppingRemindersEnabled) {
        await disableShoppingReminders();
        setShoppingRemindersEnabled(false);
      } else {
        const permissionGranted = await enableShoppingReminders();

        if (!permissionGranted) {
          Alert.alert(
            "Notifications disabled",
            "Please allow notifications in your device settings to receive shopping reminders.",
          );
          return;
        }

        setShoppingRemindersEnabled(true);
      }
    } catch (error) {
      console.error("Shopping reminder error:", error);
      Alert.alert("Error", "Unable to update shopping reminders.");
    }
  };

  useEffect(() => {
    const loadReminderStatus = async () => {
      try {
        const shoppingEnabled = await isShoppingReminderScheduled();
        const mealPlanningEnabled = await isMealPlanningReminderScheduled();

        setShoppingRemindersEnabled(shoppingEnabled);
        setMealPlanningRemindersEnabled(mealPlanningEnabled);
      } catch (error) {
        console.error("Error loading reminder status:", error);
      }
    };

    loadReminderStatus();
  }, []);

  const handleMealPlanningReminderToggle = async () => {
    try {
      if (mealPlanningRemindersEnabled) {
        await disableMealPlanningReminders();
        setMealPlanningRemindersEnabled(false);
      } else {
        const permissionGranted = await enableMealPlanningReminders();

        if (!permissionGranted) {
          Alert.alert(
            "Notifications disabled",
            "Please allow notifications in your device settings to receive meal planning reminders.",
          );
          return;
        }

        setMealPlanningRemindersEnabled(true);
      }
    } catch (error) {
      console.error("Meal planning reminder error:", error);
      Alert.alert("Error", "Unable to update meal planning reminders.");
    }
  };

  const handleSignOut = async () => {
    setSignOutError("");
    try {
      await signOut();
      router.replace("/(auth)/sign-in" as Href);
    } catch {
      setSignOutError("We couldn’t sign you out just now. Please try again.");
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);

    try {
      await request("/api/auth/deleteAccount", {
        method: "DELETE",
      });

      await signOut();

      router.replace("/(auth)/sign-in" as Href);
    } catch (error) {
      console.error("Account deletion error:", error);

      Alert.alert(
        "Deletion failed",
        "We couldn't delete your account. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handlePickProfileImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const imageUri = result.assets[0].uri;

      setIsUploadingPhoto(true);

      await user?.setProfileImage({
        file: imageUri,
      });

      await user?.reload();

      Alert.alert("Success", "Your profile picture has been updated.");
    } catch (error) {
      console.error("Profile image upload error:", error);

      Alert.alert(
        "Upload failed",
        "Unable to update your profile picture. Please try again.",
      );
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20 }}
      >
        {/* Header */}
        <View className="flex mb-2 flex-row relative items-center">
          <Pressable
            onPress={() => router.push("/(tabs)/profile")}
            className="bg-sage-light rounded-full p-3 z-50"
          >
            <Image
              source={icons.arrow}
              style={{
                width: 24,
                height: 24,
              }}
              resizeMode="contain"
            />
          </Pressable>

          <Text className="text-primary-dark font-heading text-3xl absolute left-0 right-0 text-center">
            Settings
          </Text>
        </View>

        {/* Profile */}
        <View className="items-center mb-6">
          <View className="relative">
            {user?.imageUrl ? (
              <Image
                source={{ uri: user.imageUrl }}
                className="w-24 h-24 rounded-full"
                resizeMode="cover"
              />
            ) : (
              <View className="w-24 h-24 rounded-full bg-primary items-center justify-center">
                <Text className="text-white text-3xl font-bold">
                  {(
                    user?.firstName?.[0] ||
                    user?.fullName?.[0] ||
                    user?.primaryEmailAddress?.emailAddress?.[0] ||
                    "?"
                  ).toUpperCase()}
                </Text>
              </View>
            )}

            <Pressable
              onPress={handlePickProfileImage}
              disabled={isUploadingPhoto}
              className="absolute bottom-0 right-0 bg-primary-dark p-2 rounded-full border-2 border-background"
            >
              <Ionicons
                name={isUploadingPhoto ? "hourglass-outline" : "camera"}
                size={16}
                color="#FFFFFF"
              />
            </Pressable>
          </View>
          <View className="flex-row items-center gap-2 mt-3">
            <Text className="text-foreground font-recipe-title text-xl">
              {user?.fullName || user?.firstName || "Morsel cook"}
            </Text>

            <Pressable
              onPress={() => {
                setName(user?.fullName || user?.firstName || "");
                setIsEditingName(true);
              }}
            >
              <Ionicons name="pencil" size={16} color="#53765B" />
            </Pressable>
          </View>

          <Text className="text-foreground font-body text-sm mt-1">
            {user?.primaryEmailAddress?.emailAddress || "Your account"}
          </Text>
        </View>

        {/* Preferences */}
        <View className="mb-6">
          <Text className="text-primary-dark font-button text-sm mb-3">
            PREFERENCES
          </Text>

          {/* Shopping Reminders */}
          <View className="flex-row items-center justify-between py-4 border-b border-sage-light">
            <View className="flex-row items-center gap-3 flex-1">
              <View className="bg-sage-light p-3 rounded-xl">
                <Ionicons name="cart-outline" size={22} color="#53765B" />
              </View>

              <View className="flex-1">
                <Text className="text-foreground font-ingredient text-base">
                  Shopping Reminders
                </Text>
                <Text className="text-foreground font-body text-xs mt-1">
                  Reminders about items on your shopping list
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleShoppingReminderToggle}
              className={`w-11 h-6 rounded-full justify-center px-1 ${
                shoppingRemindersEnabled ? "bg-primary-dark" : "bg-gray-300"
              }`}
            >
              <View
                className={`w-4 h-4 bg-white rounded-full ${
                  shoppingRemindersEnabled ? "self-end" : "self-start"
                }`}
              />
            </Pressable>
          </View>

          {/* Meal Planning Reminders */}
          <View className="flex-row items-center justify-between py-4">
            <View className="flex-row items-center gap-3 flex-1">
              <View className="bg-sage-light p-3 rounded-xl">
                <Ionicons name="calendar-outline" size={22} color="#53765B" />
              </View>

              <View className="flex-1">
                <Text className="text-foreground font-ingredient text-base">
                  Meal Planning Reminders
                </Text>
                <Text className="text-foreground font-body text-xs mt-1">
                  Reminders to plan your upcoming meals
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleMealPlanningReminderToggle}
              className={`w-11 h-6 rounded-full justify-center px-1 ${
                mealPlanningRemindersEnabled ? "bg-primary-dark" : "bg-gray-300"
              }`}
            >
              <View
                className={`w-4 h-4 bg-white rounded-full ${
                  mealPlanningRemindersEnabled ? "self-end" : "self-start"
                }`}
              />
            </Pressable>
          </View>
        </View>

        {/* About */}
        <View className="mb-6">
          <Text className="text-primary-dark font-button text-sm mb-3">
            ABOUT
          </Text>

          <Pressable className="flex-row items-center justify-between py-3">
            <View className="flex-row items-center gap-3">
              <View className="bg-sage-light p-3 rounded-xl">
                <Ionicons
                  name="information-circle-outline"
                  size={22}
                  color="#53765B"
                />
              </View>

              <View>
                <Text className="text-foreground font-ingredient text-base">
                  About Morsel
                </Text>
                <Text className="text-foreground font-body text-xs mt-1">
                  App information and version
                </Text>
              </View>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#53765B" />
          </Pressable>
        </View>

        {/* Account Actions */}
        <View className="border-t border-sage-light pt-4 gap-5">
          <View className="mt-8">
            {signOutError ? (
              <Text
                accessibilityRole="alert"
                className="mb-3 font-body text-sm text-red-700"
              >
                {signOutError}
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              onPress={handleSignOut}
              className="min-h-14 items-center justify-center rounded-full border border-primary"
            >
              <Text className="font-button text-base text-primary-dark">
                Sign out
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => setShowDeleteModal(true)}
            disabled={isDeleting}
            className="min-h-14 items-center flex-row gap-2 justify-center rounded-full border border-red-600"
          >
            <Ionicons name="trash-outline" size={22} color="#C0392B" />
            <Text className="text-red-600 font-ingredient text-base">
              Delete Account
            </Text>
          </Pressable>
        </View>

        {/* Footer */}
        <View className="items-center mt-10 mb-5">
          <Text className="text-primary-dark font-heading text-2xl">
            Morsel
          </Text>
          <Text className="text-foreground font-body text-xs mt-1">
            Made with love for food lovers.
          </Text>
          <Text className="text-foreground font-body text-xs mt-1">
            Version 1.0.0
          </Text>
        </View>
      </ScrollView>
      <Modal
        visible={isEditingName}
        transparent
        animationType="fade"
        onRequestClose={() => setIsEditingName(false)}
      >
        <View className="flex-1 bg-black/40 justify-center px-6">
          <View className="bg-white rounded-3xl p-6">
            <Text className="font-heading text-xl text-foreground mb-2">
              Edit your name
            </Text>

            <Text className="font-body text-sm text-foreground mb-4">
              Update the name displayed on your profile.
            </Text>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              autoCapitalize="words"
              className="border border-sage-light rounded-xl px-4 py-3 font-body text-base text-foreground"
            />

            <View className="flex-row gap-3 mt-5">
              <Pressable
                onPress={() => setIsEditingName(false)}
                className="flex-1 rounded-xl py-3 bg-sage-light items-center"
              >
                <Text className="font-button text-primary-dark">Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleSaveName}
                className="flex-1 rounded-xl py-3 bg-primary-dark items-center"
              >
                <Text className="font-button text-white">Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <ConfirmModal
        id="delete-account-modal"
        visible={showDeleteModal}
        title="Delete Your Account?"
        message="This will permanently delete your account, recipes, pantry items, meal plans, and shopping lists. This action cannot be undone."
        confirmText="Delete Account"
        cancelText="Keep Account"
        loadingText="Deleting Account..."
        confirmColor="#C0392B"
        loading={isDeleting}
        onCancel={() => {
          if (!isDeleting) {
            setShowDeleteModal(false);
          }
        }}
        onConfirm={handleDeleteAccount}
      />
    </SafeAreaView>
  );
};

export default SettingsPage;
