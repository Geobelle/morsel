import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";

interface MealOptionsMenuProps {
  id: string;
  onEdit: () => void;
  onDelete: () => void;
}

const MealOptionsMenu = ({ id, onEdit, onDelete }: MealOptionsMenuProps) => {
  const menuButtonRef = useRef<React.ElementRef<typeof View>>(null);

  const [isOpen, setIsOpen] = useState(false);

  const [position, setPosition] = useState({
    x: 0,
    y: 0,
  });

  const openMenu = () => {
    menuButtonRef.current?.measureInWindow((x, y, width, height) => {
      setPosition({
        x: x + width,
        y: y + height,
      });

      setIsOpen(true);
    });
  };

  const handleAction = (action: () => void) => {
    setIsOpen(false);
    action();
  };

  return (
    <>
      {/* Three-dot button */}
      <View ref={menuButtonRef} collapsable={false} nativeID={id}>
        <Pressable
          onPress={openMenu}
          className="h-10 w-10 items-center justify-center rounded-full bg-sage-light"
          hitSlop={8}
        >
          <Ionicons name="ellipsis-vertical" size={22} color="#53765B" />
        </Pressable>
      </View>

      {/* Floating menu overlay */}
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setIsOpen(false)}
      >
        <View className="flex-1">
          {/* Tap outside to close */}
          <Pressable
            onPress={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/10"
          />

          {/* Menu */}
          <View
            style={{
              position: "absolute",
              top: position.y,
              left: position.x - 145,
              zIndex: 999,
              elevation: 10,
            }}
            className="w-44 rounded-2xl border border-sage-light bg-background py-2 shadow-lg"
          >
            {/* Edit */}
            <Pressable
              onPress={() => handleAction(onEdit)}
              className="flex-row items-center gap-3 px-4 py-3"
            >
              <Ionicons name="create-outline" size={19} color="#53765B" />

              <Text className="font-body text-foreground">Edit</Text>
            </Pressable>

            <View className="h-px bg-sage-light my-1" />

            {/* Delete */}
            <Pressable
              onPress={() => handleAction(onDelete)}
              className="flex-row items-center gap-3 px-4 py-3"
            >
              <Ionicons name="trash-outline" size={19} color="#D64545" />

              <Text className="font-body text-[#D64545]">Delete</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default MealOptionsMenu;
