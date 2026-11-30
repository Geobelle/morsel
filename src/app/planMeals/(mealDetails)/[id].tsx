import { useApi } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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

const MealDetails = () => {
  const { id, date, mealName } = useLocalSearchParams<{
    id: string;
    date: string;
    mealName: string;
  }>();

  const { request } = useApi();

  const [daysMeal, setDaysMeal] = useState<MealPlan | null>(null);

  useEffect(() => {
    const fetchMealPlan = async () => {
      try {
        const data = await request(`/api/planMeals/getMealByDate/${date}`, {
          method: "GET",
        });

        setDaysMeal(data.data);
      } catch (error) {
        console.error("API error:", error);
      }
    };

    if (date) {
      fetchMealPlan();
    }
  }, [date]);

  const selectedMeal = daysMeal?.meals.find((meal) => meal._id === id);

  const getDisplayDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  };

  const recipe =
    selectedMeal?.recipe && typeof selectedMeal.recipe === "object"
      ? (selectedMeal.recipe as ReciepeDetails)
      : null;

  return (
    <SafeAreaView className="flex-1 p-5 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="flex mb-4 flex-row relative items-start">
          <Pressable
            onPress={() => {
              router.push("/planMeals");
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
            Meal Details
          </Text>
        </View>

        <View className="my-3 py-3  w-full rounded-full flex-row gap-4 items-center bg-sage-light justify-center">
          <Ionicons name="calendar-outline" size={30} color="#53765B" />

          <Text className="text-primary-dark font-recipe-title text-lg">
            {date ? getDisplayDate(date) : ""}
          </Text>
        </View>

        {recipe?.image && (
          <Image
            source={{ uri: recipe.image }}
            className="w-full h-48 rounded-2xl"
            resizeMode="cover"
          />
        )}
        <Text className="text-foreground font-heading text-3xl mt-4 ">
          {recipe?.name}
        </Text>

        <View className="flex-row justify-between">
          <View className="my-3 p-3  w-fit rounded-full flex-row gap-2 items-center bg-sage-light justify-center">
            <Ionicons name="time-outline" size={20} color="#53765B" />

            <Text className="text-foreground font-button ">Prep time:</Text>
            <Text className="text-primary-dark font-heading capitalize ">
              {recipe?.prepTime}
            </Text>
          </View>
          <View className="my-3 p-3  w-fit rounded-full flex-row gap-2 items-center bg-sage-light justify-center">
            <Ionicons name="restaurant-outline" size={20} color="#53765B" />

            <Text className="text-foreground font-button ">Meal Category:</Text>
            <Text className="text-primary-dark font-heading capitalize ">
              {selectedMeal?.name}
            </Text>
          </View>
        </View>
        <View className="my-3 p-3  w-full rounded-2xl  gap-2  bg-sage-light ">
          <View className=" flex-row gap-2 ">
            <Ionicons name="document-text-outline" size={20} color="#53765B" />
            <Text className="text-primary-dark font-heading text-xl">Note</Text>
          </View>
          <Text className="text-foreground">{selectedMeal?.note}</Text>
        </View>

        <Pressable
          onPress={() => {
            if (!recipe?._id) return;

            router.push({
              pathname: "/(recipeDetails)/recipeDetailsPage/[id]",
              params: { id: recipe._id },
            });
          }}
          className="flex-row gap-2 mt-4 justify-center items-center bg-sage-light p-4 w-full rounded-full border border-primary"
        >
          <Ionicons name="book-outline" size={20} color="#53765B" />
          <Text className="font-button text-xl text-primary-dark">
            View Recipe
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            if (!recipe?._id || !selectedMeal) return;

            if (selectedMeal.type === "custom") {
              router.push({
                pathname: "/planMeals/(editCustomMeal)/[id]",
                params: {
                  id: selectedMeal._id,
                  date: date,
                },
              });
            } else {
              router.push({
                pathname: "/planMeals/(editMeal)/[id]",
                params: {
                  id: selectedMeal._id,
                  date: date,
                },
              });
            }
          }}
          className="flex-row gap-2 mt-4 justify-center items-center bg-primary-dark p-4 w-full rounded-full border border-primary"
        >
          <Ionicons name="pencil-outline" size={20} color="#FBFCFB" />

          <Text className="font-button text-xl text-background">Edit Meal</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default MealDetails;
