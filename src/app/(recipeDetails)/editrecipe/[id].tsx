import { useApi } from "@/lib/api";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottomDrawer from "../../../../components/BottomDrawer";
import CategoryDropDown from "../../../../components/CategoryDropdown";
import ImagePickerComponent from "../../../../components/ImagePicker";
import IngredientsFields from "../../../../components/IngredientsFields";
import InstructionsField from "../../../../components/InstructionsField";

import ConfirmModal from "../../../../components/ConfirmModal";
import { icons } from "../../../../constants/icons";
import image from "../../../../constants/image";
import { uploadImage } from "../../../../utils/uploadImage";

interface ReciepeDetails {
  id: string;
  image: string;
  name: string;
  time: string;
  category: string;
  ingredients: Ingredients[];
  instructions: Preparation[];
}

const EditRecipe = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  // const recipe = reciepeDetails.find((item) => item.id === id);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const isFocused = useIsFocused();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [time, setTime] = useState("");
  const [ingredients, setIngredients] = useState<
    { id: string; name: string; quantity: string }[]
  >([]);

  const [instructions, setInstructions] = useState<
    { id: string; text: string }[]
  >([]);

  const addIngredient = () => {
    setIngredients((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name: "",
        quantity: "",
      },
    ]);
  };

  const updateIngredient = (
    id: string,
    field: "name" | "quantity",
    value: string,
  ) => {
    setIngredients((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const deleteIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((item) => item.id !== id));
  };

  const addStep = () => {
    setInstructions((prev) => {
      const nextId = Math.max(0, ...prev.map((step) => Number(step.id))) + 1;

      return [...prev, { id: nextId.toString(), text: "" }];
    });
  };

  const updateStep = (id: string, text: string) => {
    setInstructions((prev) =>
      prev.map((step) => (step.id === id ? { ...step, text } : step)),
    );
  };

  const deleteStep = (id: string) => {
    setInstructions((prev) => prev.filter((step) => step.id !== id));
  };
  const { request } = useApi();

  useEffect(() => {
    const fetchRecipeDetails = async () => {
      try {
        const data = await request(`/api/recipes/details/${id}`, {
          method: "GET",
        });
        const recipedetails = data.data;

        setName(recipedetails.name);
        setTime(recipedetails.prepTime);
        setCategory(recipedetails.category);
        setSelectedImage(recipedetails.image);
        setIngredients(
          recipedetails.ingredients.map((item: any, index: number) => ({
            id: item.id?.toString() || index.toString(),
            name: item.name || "",
            quantity: item.quantity || "",
          })),
        );

        setInstructions(
          recipedetails.instructions.map((step: any, index: number) => ({
            id: step.id?.toString() || index.toString(),
            text: step.name || step.text || "",
          })),
        );
      } catch (error) {
        console.error("API error:", error);
      }
    };
    if (id) {
      fetchRecipeDetails();
    }
  }, [id]);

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

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveChanges = async () => {
    setIsSaving(true);

    try {
      let imgUrl = selectedImage || "";

      // Upload only if the image has been changed
      if (selectedImage && selectedImage !== selectedImage) {
        const auth = await request("/api/pantry/imagekit-auth");
        imgUrl = await uploadImage(selectedImage, auth);
      }
      await request(`/api/recipes/edit/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: name,
          prepTime: time,
          category: category,
          imgUrl: imgUrl,
          ingredients: ingredients,
          instructions: instructions.map((step) => ({
            id: step.id,
            name: step.text,
          })),
        }),
      });

      setShowConfirmModal(false);

      router.push({
        pathname: "/(recipeDetails)/recipeDetailsPage/[id]",
        params: { id },
      });
    } catch (error) {
      console.error("Error updating recipe", error);
      Alert.alert(
        "Update failed",
        "Could not update your recipe. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 p-5 bg-background">
      <ScrollView>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View>
            <View className="flex mb-6 flex-row relative items-center">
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
                Edit Recipe Details
              </Text>
            </View>

            <Pressable
              onPress={() => setShowDrawer(true)}
              className="my-6 border border-dashed border-primary w-full h-[220px] rounded-xl flex items-center justify-center"
            >
              {selectedImage ? (
                <Image
                  source={{ uri: selectedImage }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <>
                  <Text className="mb-2 text-primary-dark font-button text-xl">
                    Add a photo
                  </Text>

                  <View className="bg-sage-light p-6 rounded-full">
                    <Image
                      source={image.camera}
                      style={{ width: 60, height: 60 }}
                      resizeMode="contain"
                    />
                  </View>
                </>
              )}
            </Pressable>
            {isFocused && showDrawer && (
              <BottomDrawer
                visible={showDrawer}
                onClose={() => setShowDrawer(false)}
              >
                <ImagePickerComponent
                  onImageSelected={(uri) => {
                    setSelectedImage(uri);
                    setShowDrawer(false);
                  }}
                />
              </BottomDrawer>
            )}

            <View>
              <Text className="mb-2 text-primary-dark font-button text-xl">
                Item name *
              </Text>

              <View style={styles.container}>
                <Image
                  source={image.leaf}
                  style={styles.icon}
                  resizeMode="contain"
                />

                <TextInput
                  style={styles.input}
                  onChangeText={setName}
                  value={name}
                  autoCapitalize="words"
                  placeholder="e.g tomatoes"
                  placeholderTextColor="#8FB89A"
                />
              </View>
            </View>

            <View className="mt-6">
              <Text className="mb-2 text-primary-dark font-button text-xl">
                Category *
              </Text>

              <CategoryDropDown value={category} onChange={setCategory} />
            </View>

            <View className="mt-6">
              <Text className="mb-2 text-primary-dark font-button text-xl">
                Prep time *
              </Text>

              <View style={styles.container}>
                <Image
                  source={image.time}
                  style={{ width: 20, height: 20 }}
                  resizeMode="contain"
                />

                <TextInput
                  style={styles.input}
                  onChangeText={setTime}
                  value={time}
                  placeholder="e.g 45 mins"
                  placeholderTextColor="#8FB89A"
                />
              </View>
            </View>

            <View className="mt-6 border border-sage-light p-3 rounded-3xl">
              <View className="flex flex-row justify-between items-center">
                <Text className="mb-2 text-primary-dark font-button text-xl">
                  Ingredients
                </Text>

                <Pressable
                  className="flex flex-row gap-3 items-center"
                  onPress={addIngredient}
                >
                  <Text className="mb-2 text-primary-dark font-ingredient text-lg">
                    Add ingredients
                  </Text>

                  <Image
                    source={image.add}
                    style={{ width: 20, height: 20 }}
                    resizeMode="contain"
                  />
                </Pressable>
              </View>

              {ingredients.map((item) => (
                <IngredientsFields
                  key={item.id}
                  ingredientName={item.name}
                  quantity={item.quantity}
                  onChangeQantity={(quantity) =>
                    updateIngredient(item.id, "quantity", quantity)
                  }
                  onChangeText={(name) =>
                    updateIngredient(item.id, "name", name)
                  }
                  onDelete={() => deleteIngredient(item.id)}
                />
              ))}
            </View>

            <View className="mt-6 border border-sage-light p-3 rounded-3xl">
              <View className="flex flex-row justify-between items-center">
                <Text className="mb-2 text-primary-dark font-button text-xl">
                  Instructions
                </Text>

                <Pressable
                  className="flex flex-row gap-3 items-center"
                  onPress={addStep}
                >
                  <Text className="mb-2 text-primary-dark font-ingredient text-lg">
                    Add steps
                  </Text>

                  <Image
                    source={image.add}
                    style={{ width: 20, height: 20 }}
                    resizeMode="contain"
                  />
                </Pressable>
              </View>

              {instructions.map((step, index) => (
                <InstructionsField
                  key={step.id}
                  number={index + 1}
                  text={step.text}
                  onChangeText={(text) => updateStep(step.id, text)}
                  onDelete={() => deleteStep(step.id)}
                />
              ))}
            </View>

            <Pressable
              onPress={() => setShowConfirmModal(true)}

              className="bg-primary-dark py-4 items-center rounded-full mt-6"
            >
              <Text className="text-xl font-button text-background">
                Save Changes
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowDeleteModal(true)}
              className="border-2 border-red-500 py-4 items-center rounded-full mt-4"
            >
              <Text className="text-xl font-button text-red-500">
                Delete items
              </Text>
            </Pressable>
          </View>
        </TouchableWithoutFeedback>
      </ScrollView>
      <ConfirmModal
        id="edit-recipe-modal"
        visible={showConfirmModal}
        title="Save Changes?"
        message="Are you sure you want to save the changes made to this recipe?"
        confirmText="Save Changes"
        cancelText="Go Back"
        loadingText="Saving..."
        confirmColor="#53765B"
        loading={isSaving}
        onCancel={() => setShowConfirmModal(false)}
        onConfirm={handleSaveChanges}
      />

      <ConfirmModal
        id="delete-recipe-modal"
        visible={showDeleteModal}
        title="Are You Sure You Want to Delete Recipe ?"
        message={`Are you sure you want to delete "${name || "this recipe"}"? This action cannot be undone.`}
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

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#8FB89A",
    borderRadius: 10,
    backgroundColor: "#FBFCFB",
    marginTop: 4,
    gap: 10,
  },
  icon: {
    width: 30,
    height: 30,
  },
  input: {
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    fontSize: 14,
    color: "#493F38",
  },
});

export default EditRecipe;
