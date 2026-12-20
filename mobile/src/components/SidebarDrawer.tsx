/** The virtualized chat/people list; account navigation lives in the right drawer. */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AppState,
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Fonts, Typography } from "@/constants/theme";
import {
  useBrutalStyles,
  useBrutalTheme,
  type BrutalPalette,
} from "@/hooks/use-brutal-theme";
import { Channel, User } from "@/types/chat";
import { api } from "@/services/api";
import { MonogramAvatar } from "./brutal/MonogramAvatar";
import { useDirectory } from "./useDirectory";
import { DirectoryControls } from "./DirectoryControls";
import { SearchField } from "./ui/SearchField";
import { NavigationMenuButton } from "./NavigationDrawer";
import { AppIcon } from "./ui/AppIcon";
import { MotionPressable as Pressable } from "./ui/MotionPressable";
import { UserAvatar } from "./ui/UserAvatar";
import { EmptyState } from "./ui/EmptyState";
import { subscribeRealtime } from "@/services/realtime";

interface Props {
  currentUserId: string;
  activeChannelId: string;
  onSelectChannel: (id: string, workspaceId?: string) => void;
  showPeople: boolean;
  onOpenNavigation: () => void;
  onCreateChat: () => void;
  canCreateChat: boolean;
  onOpenCamera: () => void;
  cameraBusy: boolean;
}
type Row = { kind: "chat"; chat: Channel } | { kind: "person"; person: User };
const keyExtractor = (row: Row) =>
  row.kind === "chat" ? row.chat.id : row.person.id;
export function SidebarDrawer({
  currentUserId,
  activeChannelId,
  onSelectChannel,
  showPeople,
  onOpenNavigation,
  onCreateChat,
  canCreateChat,
  onOpenCamera,
  cameraBusy,
}: Props) {
  const styles = useBrutalStyles(createStyles);
  const colors = useBrutalTheme();
  const insets = useSafeAreaInsets();
  const [pendingPerson, setPendingPerson] = useState("");
  const [personError, setPersonError] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const inFlight = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const openPerson = useCallback(
    async (personId: string) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setPendingPerson(personId);
      setPersonError("");
      try {
        const channel = await api.createDirect(personId);
        if (alive.current) onSelectChannel(channel.id);
      } catch (failure) {
        if (alive.current)
          setPersonError(
            failure instanceof Error
              ? failure.message
              : "Couldn't open this chat. Try again.",
          );
      } finally {
        inFlight.current = false;
        if (alive.current) setPendingPerson("");
      }
    },
    [onSelectChannel],
  );
  const rooms = useDirectory(api.fetchChannelDirectory, !showPeople);
  const people = useDirectory(api.fetchTeamDirectory, showPeople);
  const directory = showPeople ? people : rooms;
  const reloadRooms = rooms.reload;
  const reloadPeople = people.reload;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribeRealtime((event) => {
      if (
        event.type === "call.updated" ||
        event.type === "groupcall.updated" ||
        event.type === "settings.updated"
      )
        return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (showPeople) reloadPeople();
        else reloadRooms();
      }, 200);
    });
    return () => {
      unsubscribe();
      if (timer) clearTimeout(timer);
    };
  }, [showPeople, reloadRooms, reloadPeople]);
  useEffect(() => {
    const timer = setInterval(() => {
      if (AppState.currentState !== "active") return;
      if (showPeople) reloadPeople();
      else reloadRooms();
    }, 30000);
    return () => clearInterval(timer);
  }, [reloadRooms, reloadPeople, showPeople]);
  const data: Row[] = showPeople
    ? (people.page?.data || []).map((person) => ({ kind: "person", person }))
    : (rooms.page?.data || []).map((chat) => ({ kind: "chat", chat }));
  const renderItem = useCallback(
    ({ item }: { item: Row }) => {
      if (item.kind === "person") {
        const isSelf = item.person.id === currentUserId;
        const content = (
          <>
            <UserAvatar user={item.person} size={52} />
            <View style={styles.rowBody}>
              <Text style={styles.name} numberOfLines={1}>
                {item.person.name}
              </Text>
              <Text style={styles.preview} numberOfLines={2}>
                {pendingPerson === item.person.id
                  ? "Opening chat…"
                  : isSelf
                    ? "You"
                    : item.person.statusText || `@${item.person.handle}`}
              </Text>
            </View>
            {pendingPerson === item.person.id ? (
              <ActivityIndicator />
            ) : (
              !isSelf && (
                <AppIcon name="forward" color={colors.inkFaint} size={18} />
              )
            )}
          </>
        );
        return isSelf ? (
          <View style={styles.row}>{content}</View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Message ${item.person.name}`}
            disabled={Boolean(pendingPerson)}
            onPress={() => {
              void openPerson(item.person.id);
            }}
            style={({ pressed }) => [styles.row, pressed && styles.selectedRow]}
          >
            {content}
          </Pressable>
        );
      }
      const chat = item.chat;
      const selected = chat.id === activeChannelId;
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected }}
          accessibilityLabel={`${chat.name}${chat.isPrivate ? ", private chat" : ""}${chat.unreadCount ? `, ${chat.unreadCount} unread` : ""}`}
          style={({ pressed }) => [
            styles.row,
            selected && styles.selectedRow,
            pressed && styles.pressedRow,
          ]}
          feedbackScale={0.99}
          onPress={() => {
            onSelectChannel(chat.id, chat.workspaceId);
          }}
        >
          {chat.peer ? (
            <UserAvatar user={chat.peer} size={52} />
          ) : (
            <MonogramAvatar
              monogram={chat.name.slice(0, 2).toUpperCase()}
              size={52}
              backgroundColor={colors.selection}
            />
          )}
          <View style={styles.rowBody}>
            <View style={styles.nameLine}>
              <Text
                style={[
                  styles.name,
                  styles.chatName,
                  Boolean(chat.unreadCount) && styles.unreadName,
                ]}
                numberOfLines={1}
              >
                {chat.name}
              </Text>
              {chat.lastMessage?.timestamp &&
              !Number.isNaN(Date.parse(chat.lastMessage.timestamp)) ? (
                <Text style={styles.time}>
                  {formatChatTime(chat.lastMessage.timestamp)}
                </Text>
              ) : null}
            </View>
            <Text style={styles.preview} numberOfLines={2}>
              {chat.lastMessage?.text ||
                chat.topic ||
                `${chat.memberCount} ${chat.memberCount === 1 ? "person" : "people"}${chat.isPrivate ? " · Private chat" : " · Group chat"}`}
            </Text>
          </View>
          {!!chat.unreadCount && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{chat.unreadCount}</Text>
            </View>
          )}
        </Pressable>
      );
    },
    [
      activeChannelId,
      currentUserId,
      onSelectChannel,
      openPerson,
      pendingPerson,
      colors,
      styles,
    ],
  );
  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <View style={[styles.header, scrolled && styles.scrolledHeader]}>
        <Text style={[styles.toolbarTitle, scrolled && styles.compactTitle]}>
          {scrolled ? (showPeople ? "People" : "Chats") : "Fable"}
        </Text>
        {!showPeople && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take a photo to send"
            accessibilityState={{ busy: cameraBusy }}
            disabled={cameraBusy}
            onPress={onOpenCamera}
            style={styles.iconButton}
          >
            {cameraBusy ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <AppIcon name="camera" size={23} />
            )}
          </Pressable>
        )}
        {!showPeople && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New chat"
            accessibilityHint="Choose a contact to start a conversation"
            disabled={!canCreateChat}
            accessibilityState={{ disabled: !canCreateChat }}
            onPress={onCreateChat}
            style={[styles.compose, !canCreateChat && styles.disabled]}
          >
            <AppIcon name="compose" size={24} />
          </Pressable>
        )}
        <NavigationMenuButton onPress={onOpenNavigation} />
      </View>
      {showPeople && personError ? (
        <Text accessibilityRole="alert" style={styles.personError}>
          {personError}
        </Text>
      ) : null}
      <View style={styles.directory}>
        <FlatList<Row>
          data={data}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          initialNumToRender={16}
          maxToRenderPerBatch={10}
          windowSize={5}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScroll={(event) => {
            const next = event.nativeEvent.contentOffset.y > 60;
            if (next !== scrolled) setScrolled(next);
          }}
          scrollEventThrottle={32}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: 110 + insets.bottom },
          ]}
          scrollIndicatorInsets={{ bottom: 100 + insets.bottom }}
          ListHeaderComponent={
            <>
              <View style={styles.largeTitle}>
                <Text accessibilityRole="header" style={styles.heading}>
                  {showPeople ? "People" : "Chats"}
                </Text>
                <Text style={styles.subtitle}>
                  {showPeople
                    ? "A conversation is just a hello away."
                    : "A little closer to your people."}
                </Text>
              </View>
              <View style={styles.search}>
                <SearchField
                  accessibilityLabel={
                    showPeople ? "Search people" : "Search chats"
                  }
                  placeholder={showPeople ? "Search people" : "Search chats"}
                  value={directory.query}
                  onChangeText={directory.search}
                  maxLength={120}
                  style={styles.searchInput}
                />
              </View>
              <DirectoryControls
                label={showPeople ? "Search people" : "Search chats"}
                query={directory.query}
                onSearch={directory.search}
                total={directory.page?.total}
                loading={directory.loading}
                error={directory.error}
                onRetry={directory.reload}
                canPrevious={directory.canPrevious}
                hasMore={Boolean(directory.page?.hasMore)}
                onPrevious={directory.previous}
                onNext={directory.next}
                onFirst={directory.first}
                isFirst={directory.isFirst}
                showSearch={false}
              />
            </>
          }
          ListEmptyComponent={
            !directory.loading && !directory.error ? (
              <EmptyState
                icon={showPeople ? "people" : "chats"}
                title={
                  directory.query
                    ? "No matches"
                    : showPeople
                      ? "Your people, here"
                      : "Say your first hello"
                }
                description={
                  directory.query
                    ? "Try a different name or search term."
                    : showPeople
                      ? "People in your group will appear here. Open the menu to manage your group."
                      : "Tap the compose button above to start a conversation."
                }
              />
            ) : undefined
          }
        />
      </View>
    </SafeAreaView>
  );
}
const createStyles = (colors: BrutalPalette) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.bgPaper },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 4,
      paddingLeft: 24,
      paddingRight: 14,
      gap: 4,
      minHeight: 56,
    },
    scrolledHeader: { backgroundColor: colors.chrome },
    toolbarTitle: {
      flex: 1,
      fontFamily: Fonts.editorial,
      fontSize: 27,
      lineHeight: 34,
      letterSpacing: -0.6,
      color: colors.ink,
    },
    compactTitle: { ...Typography.headline },
    largeTitle: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 20 },
    subtitle: { ...Typography.footnote, color: colors.inkMuted, marginTop: 4 },
    heading: {
      ...Typography.largeTitle,
      color: colors.ink,
    },
    iconButton: {
      minWidth: 44,
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
    },
    compose: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.selection,
      alignItems: "center",
      justifyContent: "center",
    },
    disabled: { opacity: 0.4 },
    search: { paddingHorizontal: 8, paddingBottom: 6 },
    searchInput: {
      backgroundColor: colors.bgCardAlt,
      borderColor: "transparent",
      borderRadius: 12,
      minHeight: 44,
    },
    list: { paddingHorizontal: 12, paddingBottom: 24, flexGrow: 1 },
    directory: { flex: 1 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 15,
      gap: 14,
      minHeight: 88,
      borderRadius: 16,
    },
    selectedRow: { backgroundColor: colors.selection },
    pressedRow: { backgroundColor: colors.bgCardAlt },
    rowBody: { flex: 1, minWidth: 0 },
    nameLine: { flexDirection: "row", gap: 8, alignItems: "baseline" },
    chatName: { flex: 1 },
    unreadName: { fontWeight: "700" },
    time: { ...Typography.footnote, fontSize: 12, color: colors.inkMuted },
    name: {
      color: colors.ink,
      ...Typography.headline,
    },
    preview: {
      marginTop: 4,
      color: colors.inkMuted,
      fontFamily: Fonts.sans,
      fontSize: 15,
      lineHeight: 21,
    },
    badge: {
      minWidth: 22,
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 11,
      backgroundColor: colors.bubbleSent,
    },
    badgeText: { fontSize: 11, color: "#FFFFFF", fontFamily: Fonts.medium },
    personError: {
      color: colors.accentPink,
      paddingHorizontal: 22,
      paddingVertical: 10,
      fontFamily: Fonts.sans,
      fontSize: 14,
    },
  });

const chatTime = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});
const chatDate = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
});
function formatChatTime(timestamp: string) {
  const date = new Date(timestamp);
  return date.toDateString() === new Date().toDateString()
    ? chatTime.format(date)
    : chatDate.format(date);
}
