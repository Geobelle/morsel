import { useApi } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AddMealCard from "../../../../components/AddMealCard";
import ConfirmModal from "../../../../components/ConfirmModal";
import { icons } from "../../../../constants/icons";

interface Meal {
  _id: string;
  name: string;
  type: "default" | "custom";
  recipe: string | ReciepeDetails | null;
  note?: string;
}

interface MealPlan {
  _id: string;
  userId: string;
  date: string;
  meals: Meal[];
  createdAt: string;
  updatedAt: string;
}

const EditCustomMeal = () => {
  const { request } = useApi();

  const { id, date, recipeId } = useLocalSearchParams<{
    id: string;
    date: string;
    recipeId?: string;
  }>();

  console.log("RECEIVED RECIPE ID:", recipeId);

  const [daysMeal, setDaysMeal] = useState<MealPlan | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<ReciepeDetails | null>(
    null,
  );

  const [editedName, setEditedName] = useState<string | null>(null);
  const [editedNote, setEditedNote] = useState<string | null>(null);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch meal plan
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const fetchTodaysMeal = async () => {
        try {
          const data = await request(`/api/planMeals/getMealByDate/${date}`, {
            method: "GET",
          });

          if (isActive) {
            setDaysMeal(data.data);
          }
        } catch (error) {
          console.error("API error:", error);
        }
      };

      if (date) {
        fetchTodaysMeal();
      }

      return () => {
        isActive = false;
      };
    }, [date, request]),
  );

  // Fetch newly selected recipe
  useEffect(() => {
    let isActive = true;

    const fetchSelectedRecipe = async () => {
      if (!recipeId) {
        setSelectedRecipe(null);
        return;
      }

      try {
        const response = await request(`/api/recipes/details/${recipeId}`, {
          method: "GET",
        });

        if (isActive) {
          setSelectedRecipe(response.data);
        }
      } catch (error) {
        console.error("Error fetching selected recipe:", error);
      }
    };

    fetchSelectedRecipe();

    return () => {
      isActive = false;
    };
  }, [recipeId, request]);

  // Find selected custom meal
  const selectedMeal = daysMeal?.meals.find((meal) => meal._id === id);

  // Get attached recipe
  const originalRecipe =
    selectedMeal?.recipe && typeof selectedMeal.recipe === "object"
      ? selectedMeal.recipe
      : null;

  // Show new recipe if one has been selected
  const recipe = selectedRecipe ?? originalRecipe;

  const specificName = editedName ?? selectedMeal?.name ?? "";
  const note = editedNote ?? selectedMeal?.note ?? "";

  const getDisplayDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  // Save custom meal changes after confirmation
  const handleSaveChanges = async () => {
    if (!selectedMeal) return;

    setIsSaving(true);

    try {
      const response = await request(
        `/api/planMeals/updateMeal/${selectedMeal._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: specificName,
            note,
            ...(recipeId ? { recipeId } : {}),
          }),
        },
      );

      setShowConfirmModal(false);

      router.replace({
        pathname: "/planMeals/(mealDetails)/[id]",
        params: {
          id: response.updatedMealId,
          date,
        },
      });
    } catch (error) {
      console.error("Error updating custom meal:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 p-5 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex mb-4 flex-row relative items-start">
          <Pressable
            onPress={() => router.back()}
            className="bg-sage-light rounded-full p-3 z-50"
          >
            <Image
              source={icons.arrow}
              style={{ width: 24, height: 24 }}
              resizeMode="contain"
            />
          </Pressable>

          <Text className="text-primary-dark font-heading text-3xl absolute left-0 right-0 text-center">
            Edit Custom Meal
          </Text>
        </View>

        {/* Current or newly selected Recipe */}
        {recipe && (
          <AddMealCard
            id={recipe._id}
            name={recipe.name}
            image={recipe.image}
            prepTime={recipe.prepTime}
            category={recipe.category}
          />
        )}

        {/* Select New Recipe */}
        <Pressable
          onPress={() => {
            if (!selectedMeal) return;

            router.push({
              pathname: "/planMeals/selectRecipe",
              params: {
                date,
                type: "custom",
                mealName: selectedMeal.name,
                mealId: selectedMeal._id,
                mode: "edit",
              },
            });
          }}
          className="border-2 border-primary-dark py-3 items-center justify-center rounded-full mt-4 flex-row gap-2"
        >
          <Ionicons name="swap-horizontal-outline" size={22} color="#53765B" />

          <Text className="text-lg font-button text-primary-dark">
            Select New Recipe
          </Text>
        </Pressable>

        {/* Custom Meal Name */}
        <View className="mt-5">
          <Text className="font-recipe-title text-foreground text-2xl mb-2">
            Meal Name
          </Text>

          <TextInput
            className="border font-body text-foreground border-sage-light px-3 rounded-2xl h-14"
            value={specificName}
            onChangeText={setEditedName}
            placeholder="Enter meal name"
            placeholderTextColor="#D4D4D4"
          />
        </View>

        {/* Date */}
        <View className="my-4">
          <Text className="font-recipe-title text-foreground text-2xl">
            Date
          </Text>

          <View className="my-3 py-3 px-4 w-full rounded-2xl flex-row gap-2 items-center bg-sage-light">
            <Ionicons name="calendar-outline" size={24} color="#53765B" />

            <Text className="text-foreground font-body">
              {date ? getDisplayDate(date) : ""}
            </Text>
          </View>
        </View>

        {/* Note */}
        <View className="w-full">
          <View className="flex flex-row gap-2 mb-2">
            <Text className="font-recipe-title text-foreground text-2xl">
              Note
            </Text>

            <Text className="font-body text-foreground text-xl">
              (optional)
            </Text>
          </View>

          <TextInput
            className="border font-body text-foreground border-sage-light px-3 rounded-2xl h-20"
            value={note}
            onChangeText={setEditedNote}
            placeholder="Add a note"
            placeholderTextColor="#D4D4D4"
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Save Changes */}
        <Pressable
          onPress={() => setShowConfirmModal(true)}
          className="bg-primary-dark py-4 items-center rounded-full mt-6"
        >
          <Text className="text-xl font-button text-background">
            Save Changes
          </Text>
        </Pressable>

        {/* Cancel */}
        <Pressable
          onPress={() => router.back()}
          className="border-2 border-primary-dark py-4 items-center rounded-full mt-4 mb-5"
        >
          <Text className="text-xl font-button text-primary-dark">Cancel</Text>
        </Pressable>
      </ScrollView>

      {/* Save Changes Confirmation Modal */}
      <ConfirmModal
        id="save-custom-meal-changes-modal"
        visible={showConfirmModal}
        title="Save Meal Changes?"
        message={`Are you sure you want to save the changes to "${specificName}"?`}
        confirmText="Save Changes"
        cancelText="Go Back"
        loadingText="Saving..."
        confirmColor="#53765B"
        loading={isSaving}
        onCancel={() => {
          if (!isSaving) {
            setShowConfirmModal(false);
          }
        }}
        onConfirm={handleSaveChanges}
      />
    </SafeAreaView>
  );
};

export default EditCustomMeal;
