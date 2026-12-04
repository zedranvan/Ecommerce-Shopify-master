import React, { useEffect, useRef, useState } from "react";
import Header from "../components/Layout/Header";
import { useSelector } from "react-redux";
import socketIO from "socket.io-client";
import { format } from "timeago.js";
import { backend_url, server } from "../server";
import {
  getBackendImageUrl,
  getBackendProductImageUrl,
} from "../utils/imageUtils";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AiOutlineArrowRight, AiOutlineSend } from "react-icons/ai";
import { TfiGallery } from "react-icons/tfi";
import styles from "../styles/styles";
const ENDPOINT =
  process.env.REACT_APP_SOCKET_URL ||
  (typeof window !== "undefined" && !window.location.origin.includes(":3000")
    ? window.location.origin
    : "http://localhost:4000/");
const socketId = socketIO(ENDPOINT, { transports: ["websocket"] });

const UserInbox = () => {
  const { user } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const conversationIdFromUrl =
    searchParams.get("open") || Array.from(searchParams.keys())[0] || null;
  const [conversations, setConversations] = useState([]);
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [currentChat, setCurrentChat] = useState();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [userData, setUserData] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [activeStatus, setActiveStatus] = useState(false);
  const [open, setOpen] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    socketId.on("getMessage", (data) => {
      setArrivalMessage({
        sender: data.senderId,
        text: data.text,
        createdAt: Date.now(),
      });
    });
  }, []);

  useEffect(() => {
    arrivalMessage &&
      currentChat?.members.includes(arrivalMessage.sender) &&
      setMessages((prev) => [...prev, arrivalMessage]);
  }, [arrivalMessage, currentChat]);

  useEffect(() => {
    const getConversation = async () => {
      try {
        const resonse = await axios.get(
          `${server}/conversation/get-all-conversation-user/${user?._id}`,
          {
            withCredentials: true,
          },
        );

        setConversations(resonse.data.conversations);
      } catch (error) {
        // console.log(error);
      }
    };
    getConversation();
  }, [user, messages]);

  // Open conversation from URL (e.g. from order details "Message Seller")
  useEffect(() => {
    if (!conversationIdFromUrl || !conversations.length || !user?._id) return;
    const conversation = conversations.find((c) => c._id === conversationIdFromUrl);
    if (!conversation) return;
    setCurrentChat(conversation);
    setOpen(true);
    const sellerId = conversation.members.find((m) => m !== user._id);
    if (sellerId) {
      axios
        .get(`${server}/shop/get-shop-info/${sellerId}`)
        .then((res) => setUserData(res.data.shop))
        .catch(() => {});
    }
  }, [conversationIdFromUrl, conversations, user?._id]);

  useEffect(() => {
    if (user) {
      const userId = user?._id;
      socketId.emit("addUser", userId);
      socketId.on("getUsers", (data) => {
        setOnlineUsers(data);
      });
    }
  }, [user]);

  const onlineCheck = (chat) => {
    const chatMembers = chat.members.find((member) => member !== user?._id);
    const online = onlineUsers.find((user) => user.userId === chatMembers);

    return online ? true : false;
  };

  // get messages
  useEffect(() => {
    const getMessage = async () => {
      try {
        const response = await axios.get(
          `${server}/message/get-all-messages/${currentChat?._id}`,
        );
        setMessages(response.data.messages);
      } catch (error) {
        console.log(error);
      }
    };
    if (currentChat) getMessage();
  }, [currentChat]);

  // create new message
  const sendMessageHandler = async (e) => {
    e.preventDefault();

    const message = {
      sender: user._id,
      text: newMessage,
      conversationId: currentChat._id,
    };
    const receiverId = currentChat.members.find(
      (member) => member !== user?._id,
    );

    socketId.emit("sendMessage", {
      senderId: user?._id,
      receiverId,
      text: newMessage,
    });

    try {
      if (newMessage !== "") {
        await axios
          .post(`${server}/message/create-new-message`, message)
          .then((res) => {
            setMessages([...messages, res.data.message]);
            updateLastMessage();
          })
          .catch((error) => {
            console.log(error);
          });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const updateLastMessage = async () => {
    socketId.emit("updateLastMessage", {
      lastMessage: newMessage,
      lastMessageId: user._id,
    });

    await axios
      .put(`${server}/conversation/update-last-message/${currentChat._id}`, {
        lastMessage: newMessage,
        lastMessageId: user._id,
      })
      .then((res) => {
        setNewMessage("");
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    imageSendingHandler(file);
  };

  const imageSendingHandler = async (e) => {
    const formData = new FormData();

    formData.append("images", e);
    formData.append("sender", user._id);
    formData.append("text", newMessage);
    formData.append("conversationId", currentChat._id);

    const receiverId = currentChat.members.find(
      (member) => member !== user._id,
    );

    socketId.emit("sendMessage", {
      senderId: user._id,
      receiverId,
      images: e,
    });

    try {
      await axios
        .post(`${server}/message/create-new-message`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })
        .then((res) => {
          setMessages([...messages, res.data.message]);
          updateLastMessageForImage();
        });
    } catch (error) {
      console.log(error);
    }
  };

  const updateLastMessageForImage = async () => {
    await axios.put(
      `${server}/conversation/update-last-message/${currentChat._id}`,
      {
        lastMessage: "Photo",
        lastMessageId: user._id,
      },
    );
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="w-full bg-[#f8fafc] min-h-screen">
      <Header />
      <div className={`${styles.section} py-8`}>
        <div className="w-full h-[80vh] bg-white rounded-3xl shadow-2xl shadow-indigo-100/50 border border-slate-100 flex overflow-hidden">
          {/* Left Side: Conversation List */}
          <div
            className={`w-full 800px:w-[350px] border-r border-slate-50 flex flex-col ${open ? "hidden 800px:flex" : "flex"}`}
          >
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <div>
                <h1 className="text-[22px] font-[800] text-slate-900 tracking-tight">
                  Messages
                </h1>
                <p className="text-[13px] text-slate-400 mt-1">
                  Connect with sellers
                </p>
              </div>
              <button
                onClick={() => navigate("/profile")}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-900 hover:text-white transition-all duration-300 font-[700] text-[13px] border border-slate-100/50"
              >
                <AiOutlineArrowRight size={18} className="rotate-180" />
                <span className="hidden 800px:block">Back</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {conversations && conversations.length > 0 ? (
                conversations.map((item, index) => (
                  <MessageList
                    data={item}
                    key={index}
                    index={index}
                    setOpen={setOpen}
                    setCurrentChat={setCurrentChat}
                    me={user?._id}
                    setUserData={setUserData}
                    userData={userData}
                    online={onlineCheck(item)}
                    setActiveStatus={setActiveStatus}
                    activeChatId={currentChat?._id}
                  />
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-10 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
                    <TfiGallery size={24} className="text-slate-300" />
                  </div>
                  <p className="text-slate-400 text-[14px]">
                    No conversations yet
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Chat Window */}
          <div
            className={`flex-1 flex flex-col bg-slate-50/30 ${!open ? "hidden 800px:flex" : "flex"}`}
          >
            {currentChat ? (
              <ActualChat
                setOpen={setOpen}
                newMessage={newMessage}
                setNewMessage={setNewMessage}
                sendMessageHandler={sendMessageHandler}
                messages={messages}
                me={user._id}
                userData={userData}
                activeStatus={activeStatus}
                scrollRef={scrollRef}
                handleImageUpload={handleImageUpload}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center space-y-4">
                <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center animate-pulse">
                  <AiOutlineSend
                    size={32}
                    className="text-indigo-400 rotate-45"
                  />
                </div>
                <div className="text-center">
                  <h3 className="text-[18px] font-[700] text-slate-800">
                    Your Inbox
                  </h3>
                  <p className="text-slate-400 text-[14px] mt-1">
                    Select a conversation to start chatting
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MessageList = ({
  data,
  index,
  setOpen,
  setCurrentChat,
  me,
  setUserData,
  online,
  setActiveStatus,
  activeChatId,
}) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const handleClick = (id) => {
    navigate(`/inbox?${id}`);
    setOpen(true);
  };

  useEffect(() => {
    const userId = data.members.find((u) => u !== me);
    const getUser = async () => {
      try {
        const res = await axios.get(`${server}/shop/get-shop-info/${userId}`);
        setUser(res.data.shop);
      } catch (error) {
        console.log(error);
      }
    };
    getUser();
  }, [me, data]);

  const isActive = activeChatId === data._id;

  return (
    <div
      className={`group w-full flex items-center p-4 cursor-pointer transition-all duration-200 border-l-4 ${
        isActive
          ? "bg-indigo-50/50 border-indigo-600"
          : "bg-white border-transparent hover:bg-slate-50"
      }`}
      onClick={() => {
        handleClick(data._id);
        setCurrentChat(data);
        setUserData(user);
        setActiveStatus(online);
      }}
    >
      <div className="relative">
        <img
          src={getBackendImageUrl(backend_url, user?.avatar)}
          onError={(e) => {
            e.target.src = "/default-avatar.svg";
          }}
          alt={user?.name || "User avatar"}
          className="w-[52px] h-[52px] rounded-2xl object-cover border border-slate-100 shadow-sm"
        />
        <div
          className={`absolute -bottom-1 -right-1 w-[16px] h-[16px] rounded-full border-4 border-white ${online ? "bg-emerald-500" : "bg-slate-300"}`}
        />
      </div>

      <div className="pl-3 flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <h1
            className={`text-[15px] font-[700] truncate ${isActive ? "text-indigo-900" : "text-slate-800"}`}
          >
            {user?.name || "Shop User"}
          </h1>
          <span className="text-[11px] text-slate-400 font-[500]">
            {format(data.updatedAt)}
          </span>
        </div>
        <p
          className={`text-[13px] truncate ${isActive ? "text-indigo-600/70 font-[500]" : "text-slate-400"}`}
        >
          {data?.lastMessageId !== user?._id ? (
            <span className="text-slate-300 font-[400] mr-1">You:</span>
          ) : null}
          {data?.lastMessage}
        </p>
      </div>
    </div>
  );
};

const ActualChat = ({
  setOpen,
  newMessage,
  setNewMessage,
  sendMessageHandler,
  messages,
  me,
  userData,
  activeStatus,
  scrollRef,
  handleImageUpload,
}) => {
  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* message header */}
      <div className="w-full flex p-4 px-6 items-center justify-between border-b border-slate-50 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={getBackendImageUrl(backend_url, userData?.avatar)}
              onError={(e) => {
                e.target.src = "/default-avatar.svg";
              }}
              alt={userData?.name || "User avatar"}
              className="w-[48px] h-[48px] rounded-2xl object-cover border border-slate-100 shadow-sm"
            />
            {activeStatus && (
              <div className="absolute -top-1 -right-1 w-[12px] h-[12px] bg-emerald-500 rounded-full border-2 border-white" />
            )}
          </div>
          <div>
            <h1 className="text-[16px] font-[800] text-slate-900">
              {userData?.name}
            </h1>
            <p className="text-[12px] text-slate-400 font-[500]">
              {activeStatus ? "Online" : "Away"}
            </p>
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400 hover:text-slate-900 800px:hidden"
        >
          <AiOutlineArrowRight size={20} className="rotate-180" />
        </button>
      </div>

      {/* messages area */}
      <div className="flex-1 px-6 py-6 overflow-y-auto custom-scrollbar space-y-6 bg-slate-50/20">
        {messages &&
          messages.map((item, index) => {
            const isMe = item.sender === me;
            return (
              <div
                key={index}
                className={`flex w-full ${isMe ? "justify-end" : "justify-start"}`}
                ref={scrollRef}
              >
                <div
                  className={`flex max-w-[75%] ${isMe ? "flex-row-reverse" : "flex-row"} items-end gap-2`}
                >
                  {!isMe && (
                    <img
                      src={getBackendImageUrl(backend_url, userData?.avatar)}
                      onError={(e) => {
                        e.target.src = "/default-avatar.svg";
                      }}
                      className="w-[28px] h-[28px] rounded-lg object-cover mb-1 border border-slate-100 shadow-sm"
                      alt={userData?.name || "User avatar"}
                    />
                  )}

                  <div
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                  >
                    {item.images && (
                      <div className="mb-2 group relative">
                        <img
                          src={getBackendProductImageUrl(
                            backend_url,
                            item.images,
                          )}
                          onError={(e) => {
                            e.target.src = "/default-product.svg";
                          }}
                          className="max-w-[280px] rounded-2xl shadow-lg border-2 border-white hover:scale-[1.02] transition-transform cursor-pointer"
                          alt="Uploaded by user"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors rounded-2xl" />
                      </div>
                    )}

                    {item.text && (
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-[14px] leading-relaxed shadow-sm ${
                          isMe
                            ? "bg-indigo-600 text-white rounded-br-none shadow-indigo-100"
                            : "bg-white text-slate-700 border border-slate-100 rounded-bl-none shadow-slate-100"
                        }`}
                      >
                        {item.text}
                      </div>
                    )}

                    <span className="text-[10px] text-slate-300 font-[600] mt-1 uppercase tracking-wider">
                      {format(item.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* message input area */}
      <div className="p-4 px-6 border-t border-slate-50 bg-white">
        <form
          className="flex items-center gap-3 bg-slate-50 rounded-2xl p-2 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all border border-slate-100"
          onSubmit={sendMessageHandler}
        >
          <div className="relative group">
            <input
              type="file"
              id="chat-image"
              className="hidden"
              accept=".jpg,.jpeg,.png,.gif,.webp"
              onChange={handleImageUpload}
            />
            <label
              htmlFor="chat-image"
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white text-slate-400 hover:text-indigo-600 hover:bg-white shadow-sm border border-slate-100 cursor-pointer transition-all active:scale-95"
            >
              <TfiGallery size={18} />
            </label>
          </div>

          <input
            type="text"
            required
            placeholder="Type your message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 bg-transparent py-2.5 outline-none text-[14px] font-[500] text-slate-900 placeholder:text-slate-400"
          />

          <button
            type="submit"
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-90"
          >
            <AiOutlineSend size={18} className="rotate-0" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserInbox;
