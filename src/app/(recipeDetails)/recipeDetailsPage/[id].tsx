import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ConfirmModal from "../../../../components/ConfirmModal";
import { icons } from "../../../../constants/icons";
import image from "../../../../constants/image";
import { useApi } from "../../../lib/api";

interface ReciepeDetails {
  id: string;
  image: string;
  name: string;
  time: string;
  category: string;
  ingredients: Ingredients[];
  instructions: Preparation[];
}

const RecipeDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  // const recipe = reciepeDetails.find((item) => item.id === id);

  const { request } = useApi();

  const [recipeDetails, setRecipeDetails] = useState<ReciepeDetails | null>(
    null,
  );

  useEffect(() => {
    const fetchRecipeDetails = async () => {
      try {
        const data = await request(`/api/recipes/details/${id}`, {
          method: "GET",
        });
        setRecipeDetails(data.data);
      } catch (error) {
        console.error("API error:", error);
      }
    };

    fetchRecipeDetails();
  }, []);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteItem = async () => {
    setIsDeleting(true);

    try {
      await request(`/api/recipes/delete/${id}`, {
        method: "DELETE",
      });

      setShowDeleteModal(false);
      router.push("/(tabs)/recipes");
    } catch (error) {
      console.error("Error deleting pantry item:", error);
      Alert.alert(
        "Delete failed",
        "Could not delete this pantry item. Please try again.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 p-5 bg-background">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="flex mb-4 flex-row relative items-start">
          <Pressable
            onPress={() => {
              router.push("/(tabs)/recipes");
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
        </View>

        <View className=" w-full h-[220px] rounded-xl overflow-hidden items-center justify-center">
          <Image
            source={{ uri: recipeDetails?.image }}
            style={{
              width: "100%",
              height: "100%",
            }}
            resizeMode="cover"
          />
        </View>
        <View className="flex-row  mt-4 items-center justify-between">
          <Text className="text-primary-dark font-heading text-3xl">
            {recipeDetails?.name}
          </Text>

          <View className="flex-row  gap-3">
            <Pressable
              onPress={() => {
                router.push({
                  pathname: "/(recipeDetails)/editrecipe/[id]",
                  params: { id },
                });
              }}
              className="bg-sage-light rounded-full px-3 py-2 flex items-center justify-center"
            >
              <Text className="font-body text-primary-dark">✎ Edit</Text>
            </Pressable>

            <Pressable
              onPress={() => setShowDeleteModal(true)}
              className="bg-red-300 rounded-full flex items-center  px-3 py-3"
            >
              <Ionicons name="trash-outline" size={24} color={"#B91C1C"} />
            </Pressable>
          </View>
        </View>

        <View className="flex flex-row mt-4 gap-4">
          <View className="flex flex-row gap-3 py-2 px-4 rounded-full bg-sage-light ">
            <Image
              source={image.catergotyIcon}
              style={{
                width: 24,
                height: 24,
              }}
              resizeMode="contain"
            />

            <Text className="font-body text-primary-dark  text-center">
              {recipeDetails?.category}
            </Text>
          </View>

          <View className="flex flex-row gap-3 py-2 px-4 rounded-full bg-sage-light ">
            <Image
              source={image.time}
              style={{
                width: 24,
                height: 24,
              }}
              resizeMode="contain"
            />

            <Text className="font-body text-primary-dark  text-center">
              {recipeDetails?.time}
            </Text>
          </View>
        </View>
        <View className="p-4 mt-4 border border-sage-light rounded-3xl">
          <Text className="text-primary mb-4 font-heading text-xl">
            Ingredients
          </Text>

          {recipeDetails?.ingredients.map((item) => (
            <View
              key={item.id}
              className="flex flex-row justify-between items-center mb-3  border-b border-sage-light"
            >
              <Text className="text-foreground text-lg font-body capitalize">
                {item.name}
              </Text>
              <Text className="text-foreground font-body capitalize">
                {item.quantity}
              </Text>
            </View>
          ))}
        </View>

        <View className="p-4 mt-4 mb-10 border border-sage-light rounded-3xl ">
          <Text className="text-primary mb-4 font-heading text-xl">
            Instructions
          </Text>

          {recipeDetails?.instructions.map((item) => (
            <View
              key={item.id}
              className="flex flex-row gap-4 items-center mb-3 border-b border-sage-light"
            >
              <View className="bg-primary h-10 w-10 rounded-full items-center justify-center">
                <Text className="text-background font-button text-lg">
                  {item.id}
                </Text>
              </View>

              <Text className="text-foreground text-lg font-body w-[90%] ">
                {item.name}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <ConfirmModal
        id="delete-recipe-modal"
        visible={showDeleteModal}
        title="Are You Sure You Want to Delete Recipe ?"
        message={`Are you sure you want to delete ${recipeDetails?.name || "this item"}? This action cannot be undone.`}
        confirmText="Delete Recipe"
        cancelText="Keep Recipe"
        loadingText="Deleting..."
        confirmColor="#D64545"
        loading={isDeleting}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteItem}
      />
    </SafeAreaView>
  );
};

export default RecipeDetails;
