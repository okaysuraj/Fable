/** Compact conversation bubbles keep message actions on long press. */
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  useBrutalStyles,
  useBrutalTheme,
  type BrutalPalette,
} from "@/hooks/use-brutal-theme";
import { Fonts } from "@/constants/theme";
import type { Message, User } from "@/types/chat";
import { MessageMedia } from "./MessageMedia";
import { AppIcon } from "../ui/AppIcon";
const reactionSymbols: Record<string, string> = {
  sparkle: "✦",
  check: "✓",
  heart: "♥",
  "thumbs-up": "👍",
  laugh: "😄",
  eyes: "👀",
};

const timestampFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});
interface Props {
  onReply: (message: Message) => void;
  replyPreview?: string;
  receipt?: string;
  item: Message;
  sender: User;
  onToggleReaction: (id: string, icon: string) => void;
  onOpenActions: (id: string) => void;
  highlighted: boolean;
  isSelf: boolean;
  showSender: boolean;
  dayLabel?: string;
}
export const MessageRow = memo(function MessageRow({
  onReply,
  replyPreview,
  receipt,
  item,
  sender,
  onToggleReaction,
  onOpenActions,
  highlighted,
  isSelf,
  showSender,
  dayLabel,
}: Props) {
  const styles = useBrutalStyles(createStyles);
  const colors = useBrutalTheme();
  const date = new Date(item.timestamp);
  const timestamp = Number.isNaN(date.getTime())
    ? ""
    : timestampFormatter.format(date);
  const canAct = !item.deletedAt;
  const foreground = { color: isSelf ? colors.onSent : colors.chatInk };
  const secondary = { color: isSelf ? colors.onSentMuted : colors.chatMuted };
  return (
    <View style={styles.wrapper}>
      {dayLabel ? (
        <View style={styles.dayRow}>
          <Text style={styles.day}>{dayLabel}</Text>
        </View>
      ) : null}
      <View style={[styles.messageItem, isSelf && styles.selfItem]}>
        <Pressable
          onLongPress={() => {
            if (canAct) onOpenActions(item.id);
          }}
          delayLongPress={300}
          accessibilityActions={
            canAct
              ? [
                  { name: "longpress", label: "Message actions" },
                  { name: "reply", label: "Reply" },
                ]
              : []
          }
          onAccessibilityAction={(event) => {
            if (!canAct) return;
            if (event.nativeEvent.actionName === "reply") onReply(item);
            else onOpenActions(item.id);
          }}
          style={({ pressed }) => [
            styles.bubble,
            isSelf && styles.selfBubble,
            highlighted && styles.highlighted,
            pressed && styles.pressedBubble,
          ]}
        >
          {showSender && !isSelf ? (
            <Text style={styles.senderName}>{sender.name}</Text>
          ) : null}
          {highlighted ? (
            <Text style={[styles.caption, secondary]}>Search result</Text>
          ) : null}
          {item.replyToId ? (
            <View style={[styles.quote, isSelf && styles.selfQuote]}>
              <Text style={[styles.quoteLabel, isSelf && foreground]}>
                Reply
              </Text>
              <Text numberOfLines={2} style={[styles.caption, secondary]}>
                {replyPreview}
              </Text>
            </View>
          ) : null}
          {item.content || item.deletedAt ? (
            <Text
              selectable={!item.deletedAt}
              style={[
                styles.messageText,
                foreground,
                Boolean(item.deletedAt) && styles.deletedText,
                /^\p{Extended_Pictographic}[\p{Extended_Pictographic}\p{Emoji_Component}\s]*$/u.test(
                  item.content,
                ) && { fontSize: 32, lineHeight: 42 },
              ]}
            >
              {item.deletedAt ? "This message was deleted" : item.content}
            </Text>
          ) : null}
          {!item.deletedAt && item.codeSnippet ? (
            <View style={[styles.code, isSelf && styles.selfCode]}>
              <Text style={[styles.caption, secondary]}>
                {item.codeSnippet.language}
              </Text>
              <Text selectable style={[styles.codeText, foreground]}>
                {item.codeSnippet.code}
              </Text>
            </View>
          ) : null}
          {!item.deletedAt &&
            item.attachments?.map((asset) => (
              <MessageMedia key={asset.id} asset={asset} />
            ))}
          {Boolean(item.reactions?.length) && !item.deletedAt ? (
            <View style={styles.reactions}>
              {item.reactions?.map((reaction) => (
                <Pressable
                  key={reaction.icon}
                  accessibilityRole="button"
                  accessibilityLabel={`${reaction.reactedByMe ? "Remove" : "Add"} ${reaction.icon} reaction, ${reaction.count}`}
                  accessibilityState={{ selected: reaction.reactedByMe }}
                  onPress={() => onToggleReaction(item.id, reaction.icon)}
                  hitSlop={8}
                  style={[
                    styles.reaction,
                    reaction.reactedByMe && styles.selectedReaction,
                  ]}
                >
                  <Text style={styles.reactionText}>
                    {reactionSymbols[reaction.icon] || reaction.icon}{" "}
                    {reaction.count}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <View style={styles.metadata}>
            {item.isPinned ? (
              <AppIcon name="pin" size={12} color={secondary.color} />
            ) : null}
            {item.editedAt && !item.deletedAt ? (
              <Text style={[styles.caption, secondary]}>edited</Text>
            ) : null}
            {receipt?.startsWith("Read by") ? (
              <Text style={[styles.caption, secondary]}>{receipt}</Text>
            ) : null}
            <Text style={[styles.timestamp, secondary]}>{timestamp}</Text>
            {isSelf && !item.deletedAt ? (
              <View accessible accessibilityLabel={receipt || "Sent"}>
                <AppIcon
                  name={receipt === "Read" ? "read" : "sent"}
                  size={16}
                  color={colors.onSentMuted}
                />
              </View>
            ) : null}
          </View>
        </Pressable>
      </View>
    </View>
  );
});
const createStyles = (colors: BrutalPalette) =>
  StyleSheet.create({
    wrapper: { width: "100%" },
    dayRow: { alignItems: "center", paddingVertical: 12 },
    day: {
      backgroundColor: "transparent",
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 12,
      color: colors.chatMuted,
      fontFamily: Fonts.medium,
      fontSize: 12,
      fontWeight: "600",
      overflow: "hidden",
    },
    messageItem: {
      flexDirection: "row",
      justifyContent: "flex-start",
      width: "100%",
      paddingVertical: 3,
    },
    selfItem: { justifyContent: "flex-end" },
    bubble: {
      maxWidth: "85%",
      flexShrink: 1,
      backgroundColor: colors.chatReceived,
      borderRadius: 22,
      borderBottomLeftRadius: 7,
      paddingHorizontal: 14,
      paddingTop: 10,
      paddingBottom: 7,
      gap: 4,
    },
    selfBubble: {
      backgroundColor: colors.chatOutgoing,
      borderBottomLeftRadius: 22,
      borderBottomRightRadius: 7,
    },
    pressedBubble: { opacity: 0.82 },
    highlighted: { borderWidth: 2, borderColor: colors.chatAccent },
    senderName: {
      color: colors.chatAccent,
      fontFamily: Fonts.medium,
      fontSize: 13,
      lineHeight: 18,
      marginBottom: 2,
    },
    messageText: {
      fontFamily: Fonts.sans,
      fontSize: 17,
      lineHeight: 24,
      color: colors.chatInk,
    },
    caption: {
      fontFamily: Fonts.sans,
      fontSize: 11,
      color: colors.chatMuted,
      lineHeight: 15,
    },
    metadata: {
      flexDirection: "row",
      justifyContent: "flex-end",
      alignItems: "center",
      gap: 4,
      minHeight: 17,
      paddingLeft: 20,
    },
    timestamp: {
      fontFamily: Fonts.sans,
      fontSize: 11,
      color: colors.chatMuted,
    },
    quote: {
      borderLeftWidth: 3,
      borderLeftColor: colors.chatAccent,
      backgroundColor: "#00000008",
      paddingHorizontal: 9,
      paddingVertical: 7,
      borderRadius: 10,
      marginBottom: 4,
    },
    selfQuote: {
      borderLeftColor: colors.onSentMuted,
      backgroundColor: colors.sentInset,
    },
    selfCode: { backgroundColor: colors.sentInset },
    deletedText: { fontStyle: "italic" },
    quoteLabel: {
      color: colors.chatAccent,
      fontFamily: Fonts.medium,
      fontSize: 12,
    },
    code: { backgroundColor: "#00000008", borderRadius: 6, padding: 9, gap: 5 },
    codeText: {
      fontFamily: Fonts.mono,
      fontSize: 12,
      lineHeight: 19,
      color: colors.chatInk,
    },
    reactions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 5,
      paddingTop: 3,
    },
    reaction: {
      minWidth: 44,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 4,
      paddingHorizontal: 7,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      backgroundColor: colors.chatHeader,
    },
    selectedReaction: { borderColor: colors.chatAccent },
    reactionText: {
      fontFamily: Fonts.sans,
      fontSize: 12,
      color: colors.chatInk,
    },
  });
