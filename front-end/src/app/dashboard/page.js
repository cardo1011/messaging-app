"use client";

import "./dashboard.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  const [messageText, setMessageText] = useState("");
  const [messageStatus, setMessageStatus] = useState("");
  const [messageError, setMessageError] = useState("");

  let randomNum = Math.floor(Math.random() * 9999);
  const [chatRoomName, setChatRoomName] = useState("Room#" + randomNum);

  const [roomsList, setRoomsList] = useState([]);
  const [messages, setMessages] = useState([]); //view message feature

  function getRooms() {
    fetch("/api/listRooms", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    })
      .then((res) => {
        if (res.ok) {
          return res.json();
        } else {
          router.replace("/login");
        }
      })
      .then((apiRes) => {
        setRoomsList(apiRes.data);
      });
  }

//fetch messages from backend
  function getMessages() {
  fetch("/api/messages", {
    method: "GET",
    credentials: "include",
  })
    .then((res) => res.json())
    .then((apiRes) => {
        if (apiRes.status) {
            setMessages(apiRes.data);
        }
    });
  }

  useEffect(() => {
    getRooms(); //lists all links when dashboard first loads
    getMessages();

    fetch("/api/user", { credentials: "include" })
      .then((res) => {
        if (!res.ok) {
          router.replace("/login");
          return null;
        }
        return res.json();
      })
      .then((json) => {
        if (json) setUser(json.data);
      });
  }, []);

  function logout() {
    document.cookie = "auth=; max-age=0; path=/";
    router.replace("/login");
  }

  async function sendMessage(event) {
    event.preventDefault();

    setMessageStatus("");
    setMessageError("");

    if (!messageText.trim()) {
      setMessageError("Enter a message.");
      return;
    }

    const response = await fetch("/api/sendMessage", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        userName: user.userName,
        text: messageText,
      }),
    });

    const result = await response.json();

    if (result.status) {
      setMessageText("");
      setMessageStatus("Message sent.");
      getMessages();
    } else {
      setMessageError(result.error || "Message failed to send...");
    }
  }

  async function createChatRoom(event) {
    event.preventDefault();

    const response = await fetch("/api/createRoom", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        roomName: chatRoomName,
      }),
    });

    const result = await response.json();

    if (result.status) {
      setChatRoomName("");
      getRooms(); // loads list of rooms after adding a new one to the list of rooms
    } else {
      console.log(result.error || "Failed to create new room...");
    }
  }

  if (!user) {
    return (
      <div className="center-screen">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div className="navbar-logo">App</div>
        <div className="navbar-right">
          <span className="navbar-user">{user.userName}</span>
          <button className="btn-ghost" onClick={logout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="main">
        <div className="user-card">
          <h2>Welcome, {user.userName}!</h2>
          <p>You are logged in. This is your dashboard.</p>

          <form onSubmit={sendMessage}>
            <h3>Send Message</h3>

            <input
              type="text"
              value={messageText}
              placeholder="Enter message here..."
              onChange={(event) => setMessageText(event.target.value)}
            />
            <button type="submit">Send Message</button>
          </form>

          {messageStatus && <p>{messageStatus}</p>}
          {messageError && <p style={{ color: "#6497b1" }}> {messageError}</p>}

          // messages display section
          <div className="messages-list">
          <h3>Messages</h3>

          {messages.length === 0 ? (
           <p>No messages yet.</p>
          ) : (
            messages.map((message) => (
                <div key={message.id} className="message-item">
                    <strong>{message.userName}</strong>: {message.text}
                </div>
            ))
          )}
        </div>

          {/* <pre className="user-json">{JSON.stringify(user, null, 2)}</pre> */}

          <div className="create-room">
            <form onSubmit={createChatRoom}>
              <h3>Create New Chat Room</h3>
              <input
                type="text"
                value={chatRoomName}
                placeholder="Enter chat room name here..."
                onChange={(event) => setChatRoomName(event.target.value)}
              />
              <button>Create</button>
            </form>
          </div>
        </div>
        <div className="room-list">
          <h3>List of active rooms</h3>
          {roomsList.map((roomData) => {
            return (
              <div>
                <div>{roomData.roomName}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
