/** A small compression confirms contact; release returns directly to the resting state. */
import { useState, type ComponentRef, type Ref } from "react";
import { Pressable, type PressableProps } from "react-native";
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function MotionPressable({
  ref,
  style,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  feedbackScale = 0.97,
  ...props
}: PressableProps & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  feedbackScale?: number;
}) {
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const dynamicStyle = typeof style === "function";
  const scale = useSharedValue(1);
  const motion = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));
  return (
    <AnimatedPressable
      {...props}
      ref={ref}
      style={[dynamicStyle ? style({ pressed, hovered }) : style, motion]}
      onHoverIn={(event) => {
        if (dynamicStyle) setHovered(true);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        if (dynamicStyle) setHovered(false);
        onHoverOut?.(event);
      }}
      onPressIn={(event) => {
        if (dynamicStyle) setPressed(true);
        scale.set(
          withTiming(feedbackScale, {
            duration: 65,
            reduceMotion: ReduceMotion.System,
          }),
        );
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        if (dynamicStyle) setPressed(false);
        scale.set(
          withSpring(1, {
            stiffness: 420,
            damping: 36,
            mass: 0.7,
            overshootClamping: true,
            reduceMotion: ReduceMotion.System,
          }),
        );
        onPressOut?.(event);
      }}
    />
  );
}
