import { useApi } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ConfirmModal from "../../../components/ConfirmModal";
import MealCalendar from "../../../components/MealCalender";
import MealOptionsMenu from "../../../components/MealOptionsMenu";
import { icons } from "../../../constants/icons";

export interface Meal {
  _id: string;
  name: string;
  type: "default" | "custom";
  recipe: string | ReciepeDetails | null;
  note?: string;
}

export interface MealPlan {
  _id: string;
  userId: string;
  date: string;
  meals: Meal[];
  createdAt: string;
  updatedAt: string;
}

const PlanPage = () => {
  const { request } = useApi();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [daysMeal, setDaysMeal] = useState<MealPlan | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMealToDelete, setSelectedMealToDelete] = useState<Meal | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const mealTypes = ["Breakfast", "Lunch", "Dinner", "Snacks"];

  // Format date as YYYY-MM-DD
  const getDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Fetch meals for selected date
  useEffect(() => {
    const fetchTodaysMeal = async () => {
      try {
        const data = await request(
          `/api/planMeals/getMealByDate/${getDateKey(selectedDate)}`,
          {
            method: "GET",
          },
        );

        setDaysMeal(data.data);
      } catch (error) {
        console.error("API error:", error);
      }
    };

    fetchTodaysMeal();
  }, [selectedDate]);

  // Get meal by name
  const getMeal = (mealName: string) => {
    return daysMeal?.meals.find(
      (meal) => meal.name.toLowerCase() === mealName.toLowerCase(),
    );
  };

  // Get populated recipe
  const getMealRecipe = (mealName: string) => {
    const recipe = getMeal(mealName)?.recipe;

    if (recipe && typeof recipe === "object") {
      return recipe as ReciepeDetails;
    }

    return null;
  };

  // Get custom meals
  const customMeals =
    daysMeal?.meals.filter((meal) => meal.type === "custom") || [];

  // Navigate to meal details
  const openMealDetails = (meal: Meal) => {
    router.push({
      pathname: "/planMeals/(mealDetails)/[id]",
      params: {
        id: meal._id,
        date: getDateKey(selectedDate),
        mealName: meal.name,
      },
    });
  };

  // Delete selected meal after confirmation
  const handleDeleteMeal = async () => {
    if (!selectedMealToDelete?._id) return;

    setIsDeleting(true);

    try {
      await request(`/api/planMeals/deleteMeal/${selectedMealToDelete._id}`, {
        method: "DELETE",
      });

      setDaysMeal((prev) =>
        prev
          ? {
              ...prev,
              meals: prev.meals.filter(
                (meal) => meal._id !== selectedMealToDelete._id,
              ),
            }
          : null,
      );

      setShowDeleteModal(false);
      setSelectedMealToDelete(null);
    } catch (error) {
      console.error("Error deleting meal:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Reusable default meal section
  const renderMealSection = (mealName: string) => {
    const meal = getMeal(mealName);
    const recipe = getMealRecipe(mealName);

    return (
      <View key={mealName}>
        <Text className="text-foreground font-recipe-title text-xl">
          {mealName}
        </Text>

        {recipe && meal ? (
          <View className="my-3 flex-row items-center bg-cream p-3 rounded-2xl">
            <Pressable
              onPress={() => openMealDetails(meal)}
              className="flex-1 flex-row items-center gap-3"
            >
              <Image
                source={{ uri: recipe.image }}
                className="w-24 h-24 rounded-2xl"
                resizeMode="cover"
              />

              <View className="flex-1">
                <Text className="text-foreground font-recipe-title text-lg">
                  {recipe.name}
                </Text>

                {meal.note ? (
                  <Text className="text-primary-dark text-xs font-body mt-1">
                    {meal.note}
                  </Text>
                ) : null}
              </View>
            </Pressable>

            <MealOptionsMenu
              id={`${mealName.toLowerCase()}-menu`}
              onEdit={() => {
                if (!meal?._id) return;

                router.push({
                  pathname: "/planMeals/(editMeal)/[id]",
                  params: {
                    id: meal._id,
                    date: getDateKey(selectedDate),
                  },
                });
              }}
              onDelete={() => {
                setSelectedMealToDelete(meal);
                setShowDeleteModal(true);
              }}
            />
          </View>
        ) : (
          <Pressable
            onPress={() => {
              router.push({
                pathname: "/planMeals/selectRecipe",
                params: {
                  date: getDateKey(selectedDate),
                },
              });
            }}
            className="my-3 py-3 border border-dashed border-primary w-full rounded-2xl flex-row gap-2 items-center bg-sage-light justify-center"
          >
            <Ionicons name="add-circle" size={30} color="#53765B" />

            <Text className="text-primary-dark font-button text-lg">
              Add Meal
            </Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 p-5 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View>
          {/* Header */}
          <View className="flex mb-2 flex-row relative items-center">
            <Pressable
              onPress={() => router.push("/(tabs)")}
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
              Meal Planner
            </Text>
          </View>

          {/* Calendar */}
          <View>
            <MealCalendar onDateChange={setSelectedDate} />
          </View>

          {/* Planned Meals Header */}
          <View className="justify-between flex flex-row items-center bg-sage-light p-3 my-4 rounded-2xl mb-5">
            <Text className="font-ingredient text-lg text-foreground">
              Planned meals
            </Text>

            <Pressable
              onPress={() => {
                router.push({
                  pathname: "/planMeals/(viewDay)/[id]",
                  params: {
                    id: getDateKey(selectedDate),
                  },
                });
              }}
              className="p-2 border border-primary shadow-md rounded-full"
            >
              <Text className="font-ingredient text-lg text-primary-dark">
                View day
              </Text>
            </Pressable>
          </View>

          {/* Default Meals */}
          {mealTypes.map((mealName) => renderMealSection(mealName))}

          {/* Custom Meals */}
          {customMeals.length > 0 && (
            <View className="mt-4">
              <Text className="text-foreground font-recipe-title text-xl mb-3">
                Custom Meals
              </Text>

              {customMeals.map((meal) => {
                const recipe =
                  meal.recipe && typeof meal.recipe === "object"
                    ? meal.recipe
                    : null;

                return (
                  <View key={meal._id} className="mb-4">
                    <Text className="text-foreground font-ingredient text-lg">
                      {meal.name}
                    </Text>

                    {recipe && (
                      <View className="my-2 flex-row items-center bg-cream p-3 rounded-2xl">
                        <Pressable
                          onPress={() => openMealDetails(meal)}
                          className="flex-1 flex-row items-center gap-3"
                        >
                          <Image
                            source={{ uri: recipe.image }}
                            className="w-24 h-24 rounded-2xl"
                            resizeMode="cover"
                          />

                          <View className="flex-1">
                            <Text className="text-foreground font-recipe-title text-lg">
                              {recipe.name}
                            </Text>

                            {meal.note ? (
                              <Text className="text-primary-dark text-xs font-body mt-1">
                                {meal.note}
                              </Text>
                            ) : null}
                          </View>
                        </Pressable>

                        <MealOptionsMenu
                          id={`custom-meal-${meal._id}`}
                          onEdit={() => {
                            if (!meal?._id) return;

                            router.push({
                              pathname: "/planMeals/(editCustomMeal)/[id]",
                              params: {
                                id: meal._id,
                                date: getDateKey(selectedDate),
                              },
                            });
                          }}
                          onDelete={() => {
                            setSelectedMealToDelete(meal);
                            setShowDeleteModal(true);
                          }}
                        />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}

          {/* Generate Shopping List */}
          <Pressable className="bg-primary-dark py-4 items-center rounded-full mt-6">
            <Text className="text-xl font-button text-background">
              Generate Shopping List
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Delete Meal Confirmation Modal */}
      <ConfirmModal
        id="delete-plan-meal-modal"
        visible={showDeleteModal}
        title="Delete Planned Meal?"
        message={`Are you sure you want to delete "${selectedMealToDelete?.name || "this meal"}" from your meal plan? This action cannot be undone.`}
        confirmText="Delete Meal"
        cancelText="Keep Meal"
        loadingText="Deleting..."
        confirmColor="#D64545"
        loading={isDeleting}
        onCancel={() => {
          if (!isDeleting) {
            setShowDeleteModal(false);
            setSelectedMealToDelete(null);
          }
        }}
        onConfirm={handleDeleteMeal}
      />
    </SafeAreaView>
  );
};

export default PlanPage;
