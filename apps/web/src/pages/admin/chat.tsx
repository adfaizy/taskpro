import { useAuth } from "../contexts/AuthContext";
import { Box, Card, Text, Button, Select, MenuItem, ListItem, ListItemText, Divider } from "@mui/material";
import { useState, useEffect } from "react";
import { collection, onSnapshot, query, where, doc, sendMessage } from "firebase/firestore";
import { db, messaging } from "../lib/firebase";

const AdminChat = () => {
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

    const userChatsQuery = query(collection(db, "chats"), where("participants", arrayContains, userProfile.uid));
    const unsub = onSnapshot(userChatsQuery, (snapshot) => {
      const chatList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setChats(chatList);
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
    const messagesQuery = query(messagesRef, orderBy("timestamp", "asc"));
    const unsub = onSnapshot(messagesQuery, (snapshot) => {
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
      await addDoc(collection(db, "chats", selectedChat, "messages"), {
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
        {userProfile?.role === "admin" ? (
          <>
            <Select
              onValueChange={(value) => {
                setSelectedChat(value ? value.id : null);
                setMessages([]);
              }}
            >
              <MenuItem value="">
                <Box sx={{ pt: 2 }}>Select a user...</Box>
              </MenuItem>
              {chats.map((chat) => (
                <MenuItem key={chat.id} value={chat.id}>
                  <Box sx={{ pt: 2 }}>
                    {chat.participants?.map((p: any) => p.uid !== userProfile?.uid ? p.displayName || p.email : null)}
                  </Box>
                </MenuItem>
              ))}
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
            onChange={(e) => setRecipientId(e.target.value as string)}
            sx={{ flexGrow: 1, mr: 1 }}
          >
            <MenuItem value="">
              <Box sx={{ pt: 2 }}>Recipient</Box>
            </MenuItem>
            {chats.map((chat) => {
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
            onChange={(e) => setNewMessage(e.target.value)}
            sx={{ flexGrow: 1 }}
          />
        </Box>
      )}
    </Box>
  );
};

export default AdminChat;