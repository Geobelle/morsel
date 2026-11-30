import { router, useLocalSearchParams } from "expo-router";
import {
  Image,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

const SelectRecipeCard = ({ _id, name, prepTime, image }: ReciepeDetails) => {
  const { width } = useWindowDimensions();
  const cardWidth = (width - 100) / 2;

  const { date, type, mode, mealId, mealName } = useLocalSearchParams<{
    date: string;
    type?: string;
    mode?: string;
    mealId?: string;
    mealName?: string;
  }>();

  const handleSelectRecipe = () => {
    console.log("SELECTED RECIPE ID:", _id);
    console.log("EDIT MODE:", mode);
    console.log("EXISTING MEAL ID:", mealId);

    // Replacing the recipe in an existing custom meal
    if (mode === "edit" && mealId) {
      router.navigate({
        pathname: "/planMeals/(editCustomMeal)/[id]",
        params: {
          id: mealId,
          date,
          recipeId: String(_id),
        },
      });

      return;
    }

    // Adding a new meal
    router.push({
      pathname:
        type === "custom"
          ? "/planMeals/(addCustomMeal)/[id]"
          : "/planMeals/(addMeal)/[id]",
      params: {
        id: String(_id),
        date,
        mealName: mealName ?? "",
      },
    });
  };

  return (
    <Pressable onPress={handleSelectRecipe}>
      <View
        style={{ width: cardWidth }}
        className="bg-white rounded-3xl border border-sage-light overflow-hidden"
      >
        <Image
          source={{ uri: image }}
          style={{ width: "100%", height: 100 }}
          resizeMode="cover"
          className="shadow-lg"
        />

        <View className="p-3">
          <Text
            className="font-recipe-title capitalize text-primary-dark text-lg flex-1"
            numberOfLines={1}
          >
            {name}
          </Text>

          <Text className="text-sm text-foreground font-body">{prepTime}</Text>
        </View>
      </View>
    </Pressable>
  );
};

export default SelectRecipeCard;
