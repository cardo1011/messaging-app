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

  useEffect(() => {
    getRooms(); //lists all links when dashboard first loads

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
    <div className="dashboard-page">

      {/* SIDEBAR */}
      <div className="sidebar">

        <div className="sidebar-top">
          <h2>Rooms</h2>

          <button
            className="logout-btn"
            onClick={logout}
          >
            Logout
          </button>
        </div>

        <div className="room-list">
          {roomsList.map((roomData, index) => {
            return (
              <div
                key={index}
                className="room-card"
              >
                {roomData.roomName}
              </div>
            );
          })}
        </div>

      </div>

      {/* MAIN PANEL */}
      <div className="main-panel">

        <div className="dashboard-card">

          <h1>
            Welcome, {user.userName} 👋
          </h1>

          <p>
            Your futuristic chat dashboard.
          </p>

          {/* SEND MESSAGE */}
          <form onSubmit={sendMessage}>

            <h3>Send Message</h3>

            <div className="input-row">

              <input
                type="text"
                value={messageText}
                placeholder="Enter message here..."
                onChange={(event) =>
                  setMessageText(event.target.value)
                }
              />

              <button type="submit">
                Send
              </button>

            </div>

          </form>

          {messageStatus && (
            <p className="success-msg">
              {messageStatus}
            </p>
          )}

          {messageError && (
            <p className="error-msg">
              {messageError}
            </p>
          )}

          {/* CREATE ROOM */}
          <form onSubmit={createChatRoom}>

            <h3>Create New Chat Room</h3>

            <div className="input-row">

              <input
                type="text"
                value={chatRoomName}
                placeholder="Enter room name..."
                onChange={(event) =>
                  setChatRoomName(event.target.value)
                }
              />

              <button type="submit">
                Create
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
  }