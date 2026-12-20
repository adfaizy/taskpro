import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Button, Select, MenuItem, InputBase, ListItem, ListItemText, Divider } from "@mui/material";
import { useState, useEffect } from "react";
import { collection, onSnapshot, query, where, addDoc } from "firebase/firestore";
import { db, messaging } from "../lib/firebase";

const ChatScreen = () => {
  const { userProfile } = useAuth();
  const [chats, setChats] = useState<any[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [recipientId, setRecipientId] = useState<string>("");
  const [isTyping, setIsTyping] = useState(false);

  // Fetch chats
  useEffect(() => {
    if (!userProfile) return;

    const userChatsQuery = collection(db, "chats");
    const unsub = onSnapshot(userChatsQuery, (snapshot) => {
      const chatList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      // Filter chats that include the current user
      const filteredChats = chatList.filter((chat: any) =>
        chat.participants?.some((p: any) => p.uid === userProfile?.uid)
      );
      setChats(filteredChats);
    });

    return () => unsub();
  }, [userProfile]);

  // Fetch messages for selected chat
  useEffect(() => {
    if (!selectedChat) {
      setMessages([]);
      return;
    }

    const messagesRef = collection(db, "chats", selectedChat, "messages");
    const unsub = onSnapshot(messagesRef, (snapshot) => {
      const msgList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(msgList);
    });

    return () => unsub();
  }, [selectedChat]);

  const sendNewMessage = async () => {
    if (!newMessage.trim() || !recipientId) return;

    try {
      // Get or create chat
      const chatRef = collection(db, "chats");
      const chatSnapshot = await getDocs(query(chatRef, where("participants", "array-contains", userProfile?.uid)));
      
      let chatId = selectedChat;
      if (!chatId && chatSnapshot.docs.length > 0) {
        // Find existing chat with this recipient
        const existingChat = chatSnapshot.docs.find((doc: any) =>
          doc.participants?.some((p: any) => p.uid === recipientId)
        );
        if (existingChat) {
          chatId = existingChat.id;
        }
      }

      if (!chatId) {
        // Create new chat
        const newChatRef = await addDoc(chatRef, {
          participants: [
            { uid: userProfile?.uid, displayName: userProfile?.displayName },
            { uid: recipientId, displayName: "Unknown" }
          ],
          createdAt: new Date(),
          lastMessage: newMessage,
          lastMessageTime: new Date()
        });
        chatId = newChatRef.id;
      }

      // Send message
      await addDoc(collection(db, "chats", chatId, "messages"), {
        text: newMessage,
        senderId: userProfile?.uid,
        recipientId,
        timestamp: new Date(),
        type: "text",
      });

      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Box sx={{ mb: 3 }}>
        <Text variant="h5">Chat</Text>
        {userProfile?.role === "admin" || true ? (
          <>
            <Select
              onValueChange={(value: string) => {
                setSelectedChat(value ? value : null);
                setMessages([]);
                setRecipientId(value || "");
              }}
            >
              <MenuItem value="">
                <Box sx={{ pt: 2 }}>Select a user...</Box>
              </MenuItem>
              {chats.map((chat: any) => {
                const otherParticipant = chat.participants?.find((p: any) => p.uid !== userProfile?.uid);
                return (
                  <MenuItem key={chat.id} value={chat.id}>
                    <Box sx={{ pt: 2 }}>
                      {otherParticipant?.displayName || otherParticipant?.email}
                    </Box>
                  </MenuItem>
                );
              })}
            </Select>
          </>
        ) : (
          <Text sx={{ color: "error" }}>Access denied</Text>
        )}
      </Box>

      {/* Chat Area */}
      {selectedChat && (
        <Box sx={{ pt: 1, height: "400px", overflowY: "auto" }}>
          {messages.map((msg) => (
            <Box
              key={msg.id}
              sx={{ pt: 1, display: "flex", justifyContent: msg.senderId === userProfile?.uid ? "flex-end" : "flex-start" }}
            >
              <Box sx={{ maxWidth: "70%", padding: 1, borderRadius: 1, backgroundColor: "#e3f2fd" }}>
                <Text>{msg.text}</Text>
                <Text sx={{ fontSize: 10, color: "gray" }}>{new Date(msg.timestamp).toLocaleTimeString()}</Text>
              </Box>
            </Box>
          ))}
          {messages.length === 0 && <Text>No messages yet</Text>}
        </Box>
      )}

      {/* Message Input */}
      {selectedChat && (
        <Box sx={{ pt: 2, display: "flex", borderTop: "1px solid #eee" }}>
          <Select
            value={recipientId || ""}
            onChange={(e: any) => setRecipientId(e.target.value)}
            sx={{ flexGrow: 1, mr: 1, width: "20%" }}
          >
            <MenuItem value="">
              <Box sx={{ pt: 2 }}>Recipient</Box>
            </MenuItem>
            {chats.map((chat: any) => {
              const otherParticipant = chat.participants?.find((p: any) => p.uid !== userProfile?.uid);
              return (
                <MenuItem key={chat.id} value={chat.id}>
                  <Box sx={{ pt: 2 }}>
                    {otherParticipant?.displayName || otherParticipant?.email}
                  </Box>
                </MenuItem>
              );
            })}
          </Select>
          <Button variant="outlined" onClick={sendNewMessage}>Send</Button>
          <InputBase
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e: any) => setNewMessage(e.target.value)}
            sx={{ flexGrow: 1 }}
          />
        </Box>
      )}
    </Box>
  );
};

export default ChatScreen;