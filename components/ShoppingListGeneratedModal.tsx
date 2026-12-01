import { Modal, Pressable, ScrollView, Text, View } from "react-native";

interface ShoppingListGeneratedModalProps {
  visible: boolean;
  items: string[];
  message: string;
  onClose: () => void;
}

const ShoppingListGeneratedModal = ({
  visible,
  items,
  message,
  onClose,
}: ShoppingListGeneratedModalProps) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    onRequestClose={onClose}
  >
    <View className="flex-1 justify-center items-center bg-black/40 px-6">
      <View className="w-full max-w-md rounded-[32px] bg-background p-6">
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close shopping list generated dialog"
          className="self-end h-10 w-10 items-center justify-center rounded-full bg-sage-light"
        >
          <Text className="text-foreground text-xl">×</Text>
        </Pressable>

        <Text className="text-foreground text-2xl font-heading text-center mt-2">
          Shopping List Generated
        </Text>

        {items.length > 0 ? (
          <>
            {message ? (
              <Text className="text-foreground text-sm font-body text-center mt-3">
                {message}
              </Text>
            ) : null}
            <ScrollView className="mt-5 max-h-72">
              {items.map((item, index) => (
                <View
                  key={`${item}-${index}`}
                  className="flex-row items-center rounded-2xl bg-sage-light px-4 py-3 mb-2"
                >
                  <Text className="text-primary-dark text-lg mr-3">•</Text>
                  <Text className="text-foreground font-ingredient text-lg flex-1">
                    {item}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </>
        ) : (
          <Text className="text-foreground text-base font-body text-center mt-4 leading-6">
            {message}
          </Text>
        )}

        <Pressable
          onPress={onClose}
          className="bg-primary-dark py-4 items-center rounded-full mt-6"
        >
          <Text className="text-background text-base font-button">Close</Text>
        </Pressable>
      </View>
    </View>
  </Modal>
);

export default ShoppingListGeneratedModal;
