import { useApi } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ConfirmModal from "../../../../components/ConfirmModal";
import MealOptionsMenu from "../../../../components/MealOptionsMenu";
import { icons } from "../../../../constants/icons";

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

const ViewDay = () => {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { request } = useApi();

  const [daysMeal, setDaysMeal] = useState<MealPlan | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMealToDelete, setSelectedMealToDelete] = useState<Meal | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchTodaysMeal = async () => {
      try {
        const data = await request(`/api/planMeals/getMealByDate/${id}`, {
          method: "GET",
        });

        setDaysMeal(data.data);
      } catch (error) {
        console.error("API error:", error);
      }
    };

    if (id) {
      fetchTodaysMeal();
    }
  }, [id]);

  const getMeal = (mealName: string) => {
    return daysMeal?.meals.find(
      (meal) => meal.name.toLowerCase() === mealName.toLowerCase(),
    );
  };

  const getDisplayDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  const customMeals =
    daysMeal?.meals.filter((meal) => meal.type === "custom") || [];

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

  // Reusable section for default meals
  const renderMealSection = (mealName: string) => {
    const meal = getMeal(mealName);

    const recipe =
      meal?.recipe && typeof meal.recipe === "object"
        ? (meal.recipe as ReciepeDetails)
        : null;

    return (
      <View key={mealName}>
        <Text className="text-foreground font-recipe-title text-xl">
          {mealName}
        </Text>

        {recipe ? (
          <View className="my-3 flex-row items-center bg-cream p-3 rounded-2xl">
            <Pressable
              onPress={() => {
                if (!meal) return;

                router.push({
                  pathname: "/planMeals/(mealDetails)/[id]",
                  params: {
                    id: meal._id,
                    date: id,
                    mealName: meal.name,
                  },
                });
              }}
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

                {meal?.note ? (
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
                    date: id,
                  },
                });
              }}
              onDelete={() => {
                if (!meal) return;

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
                  date: id,
                  mealName: mealName,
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
          <View className="flex mb-8 flex-row relative items-center">
            <Pressable
              onPress={() => {
                router.back();
              }}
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
              {id ? getDisplayDate(id) : ""}
            </Text>
          </View>

          {/* Default Meals */}
          {renderMealSection("Breakfast")}
          {renderMealSection("Lunch")}
          {renderMealSection("Dinner")}
          {renderMealSection("Snacks")}

          {/* Custom Meals */}
          {customMeals.length > 0 && (
            <View className="mt-4">
              <Text className="text-foreground font-recipe-title text-xl mb-3">
                Custom Meals
              </Text>

              {customMeals.map((meal) => {
                const recipe =
                  meal.recipe && typeof meal.recipe === "object"
                    ? (meal.recipe as ReciepeDetails)
                    : null;

                return (
                  <View key={meal._id} className="mb-4">
                    <Text className="text-foreground font-ingredient text-lg">
                      {meal.name}
                    </Text>

                    {recipe && (
                      <View className="my-2 flex-row items-center bg-cream p-3 rounded-2xl">
                        <Pressable
                          onPress={() => {
                            router.push({
                              pathname: "/planMeals/(mealDetails)/[id]",
                              params: {
                                id: meal._id,
                                date: id,
                                mealName: meal.name,
                              },
                            });
                          }}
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
                                date: id,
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

          {/* Add Another Meal */}
          <Pressable
            onPress={() => {
              router.push({
                pathname: "/planMeals/selectRecipe",
                params: {
                  date: id,
                  type: "custom",
                },
              });
            }}
            className="bg-primary-dark py-4 items-center rounded-full mt-6"
          >
            <Text className="text-xl font-button text-background">
              Add another meal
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

export default ViewDay;
