import { Modal, Platform, type ModalProps } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

/** Native iOS task sheets; Android retains its full-screen Back-button convention. */
export function TaskModal(
  props: Omit<ModalProps, "animationType" | "presentationStyle">,
) {
  const reducedMotion = useReducedMotion();
  return (
    <Modal
      {...props}
      presentationStyle={Platform.OS === "ios" ? "pageSheet" : "fullScreen"}
      animationType={reducedMotion ? "fade" : "slide"}
      allowSwipeDismissal={false}
    />
  );
}
