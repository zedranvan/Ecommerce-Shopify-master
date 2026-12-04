import axios from "axios";
import React, { useRef, useState } from "react";
import { useEffect } from "react";
import { backend_url, server } from "../../server";
import {
  getBackendImageUrl,
  getBackendProductImageUrl,
} from "../../utils/imageUtils";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AiOutlineArrowRight, AiOutlineSend } from "react-icons/ai";
import { TfiGallery } from "react-icons/tfi";
import socketIO from "socket.io-client";
import { format } from "timeago.js";
const ENDPOINT =
  process.env.REACT_APP_SOCKET_URL ||
  (typeof window !== "undefined" && !window.location.origin.includes(":3000")
    ? window.location.origin
    : "http://localhost:4000/");
const socketId = socketIO(ENDPOINT, { transports: ["websocket"] });

const DashboardMessages = () => {
  const { seller } = useSelector((state) => state.seller);
  const [conversations, setConversations] = useState([]);
  const [arrivalMessage, setArrivalMessage] = useState(null);
  const [currentChat, setCurrentChat] = useState();
  const [messages, setMessages] = useState([]);
  const [userData, setUserData] = useState(null);
  const [newMessage, setNewMessage] = useState("");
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
          `${server}/conversation/get-all-conversation-seller/${seller?._id}`,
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
  }, [seller, messages]);

  useEffect(() => {
    if (seller) {
      const userId = seller?._id;
      socketId.emit("addUser", userId);
      socketId.on("getUsers", (data) => {
        setOnlineUsers(data);
      });
    }
  }, [seller]);

  const onlineCheck = (chat) => {
    const chatMembers = chat.members.find((member) => member !== seller?._id);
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
      sender: seller._id,
      text: newMessage,
      conversationId: currentChat._id,
    };
    const receiverId = currentChat.members.find(
      (member) => member.id !== seller._id,
    );

    socketId.emit("sendMessage", {
      senderId: seller._id,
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
      lastMessageId: seller._id,
    });

    await axios
      .put(`${server}/conversation/update-last-message/${currentChat._id}`, {
        lastMessage: newMessage,
        lastMessageId: seller._id,
      })
      .then((res) => {
        setNewMessage("");
      })
      .catch((error) => {
        console.log(error);
      });
  };

  // img upload

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    imageSendingHandler(file);
  };

  const imageSendingHandler = async (e) => {
    const formData = new FormData();

    formData.append("images", e);
    formData.append("sender", seller._id);
    formData.append("text", newMessage);
    formData.append("conversationId", currentChat._id);

    const receiverId = currentChat.members.find(
      (member) => member !== seller._id,
    );

    socketId.emit("sendMessage", {
      senderId: seller._id,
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
        lastMessageId: seller._id,
      },
    );
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="w-[96%] bg-white m-5 h-[85vh] rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 flex overflow-hidden">
      {/* Sidebar: Conversations */}
      <div
        className={`w-full 800px:w-[350px] border-r border-slate-50 flex flex-col ${open ? "hidden 800px:flex" : "flex"}`}
      >
        <div className="p-6 border-b border-slate-50">
          <h1 className="text-[24px] font-[800] text-slate-900">
            Inbound Center
          </h1>
          <p className="text-[13px] text-slate-400 mt-1">
            Manage customer inquiries
          </p>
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
                me={seller?._id}
                setUserData={setUserData}
                online={onlineCheck(item)}
                setActiveStatus={setActiveStatus}
                activeChatId={currentChat?._id}
              />
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-10 text-center opacity-40">
              <TfiGallery size={40} className="mb-4 text-slate-300" />
              <p className="text-slate-500 font-Poppins">No active chats</p>
            </div>
          )}
        </div>
      </div>

      {/* Main: Chat Area */}
      <div
        className={`flex-1 flex flex-col bg-slate-50/20 ${!open ? "hidden 800px:flex" : "flex"}`}
      >
        {currentChat ? (
          <UserChatWindow
            setOpen={setOpen}
            newMessage={newMessage}
            setNewMessage={setNewMessage}
            sendMessageHandler={sendMessageHandler}
            messages={messages}
            sellerId={seller._id}
            userData={userData}
            activeStatus={activeStatus}
            scrollRef={scrollRef}
            handleImageUpload={handleImageUpload}
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center space-y-6">
            <div className="w-24 h-24 bg-white rounded-[40px] shadow-xl flex items-center justify-center">
              <AiOutlineSend size={40} className="text-indigo-600 rotate-45" />
            </div>
            <div className="text-center">
              <h3 className="text-[20px] font-[700] text-slate-800">
                Support Terminal
              </h3>
              <p className="text-slate-400 max-w-[250px] mx-auto mt-2">
                Select a customer thread to view message history and reply.
              </p>
            </div>
          </div>
        )}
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
    navigate(`/dashboard-messages?${id}`);
    setOpen(true);
  };

  useEffect(() => {
    const userId = data.members.find((u) => u !== me);
    const getUser = async () => {
      try {
        const res = await axios.get(`${server}/user/user-info/${userId}`);
        setUser(res.data.user);
      } catch (error) {
        console.log(error);
      }
    };
    getUser();
  }, [me, data]);

  const isActive = activeChatId === data._id;

  return (
    <div
      className={`relative w-full flex items-center p-5 cursor-pointer transition-all duration-300 ${
        isActive
          ? "bg-indigo-50/60 border-r-4 border-indigo-600"
          : "hover:bg-slate-50 border-r-4 border-transparent"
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
          alt="User Avatar"
          className="w-[56px] h-[56px] rounded-2xl object-cover border-2 border-white shadow-md"
        />
        <div
          className={`absolute -top-1 -right-1 w-[16px] h-[16px] rounded-full border-4 border-white ${online ? "bg-emerald-500" : "bg-slate-300"}`}
        />
      </div>

      <div className="pl-4 flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <h1
            className={`text-[15px] font-[800] truncate ${isActive ? "text-indigo-900" : "text-slate-800"}`}
          >
            {user?.name || "Customer"}
          </h1>
          <span className="text-[11px] text-slate-400 font-Poppins">
            {format(data.updatedAt)}
          </span>
        </div>
        <p
          className={`text-[13px] truncate mt-0.5 ${isActive ? "text-indigo-600 font-[500]" : "text-slate-400"}`}
        >
          {data?.lastMessageId === me ? (
            <span className="text-slate-300 mr-1 italic">You:</span>
          ) : null}
          {data?.lastMessage}
        </p>
      </div>
    </div>
  );
};

const UserChatWindow = ({
  setOpen,
  newMessage,
  setNewMessage,
  sendMessageHandler,
  messages,
  sellerId,
  userData,
  activeStatus,
  scrollRef,
  handleImageUpload,
}) => {
  return (
    <div className="w-full h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 px-8 border-b border-slate-100 flex items-center justify-between bg-white shadow-sm z-10">
        <div className="flex items-center gap-4">
          <img
            src={getBackendImageUrl(backend_url, userData?.avatar)}
            onError={(e) => {
              e.target.src = "/default-avatar.svg";
            }}
            alt="User Avatar"
            className="w-[50px] h-[50px] rounded-2xl object-cover border border-slate-100"
          />
          <div>
            <h1 className="text-[17px] font-[800] text-slate-900 tracking-tight">
              {userData?.name}
            </h1>
            <div className="flex items-center gap-1.5">
              <div
                className={`w-2 h-2 rounded-full ${activeStatus ? "bg-emerald-500" : "bg-slate-300"}`}
              />
              <span className="text-[12px] font-[600] text-slate-400 uppercase tracking-widest">
                {activeStatus ? "Online" : "Terminated"}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-90"
        >
          <AiOutlineArrowRight size={20} className="rotate-180" />
        </button>
      </div>

      {/* Message Container */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 bg-[#fcfdfe]">
        {messages &&
          messages.map((item, index) => {
            const isMerchant = item.sender === sellerId;
            return (
              <div
                key={index}
                className={`flex w-full ${isMerchant ? "justify-end" : "justify-start"}`}
                ref={scrollRef}
              >
                <div
                  className={`flex max-w-[80%] gap-3 ${isMerchant ? "flex-row-reverse" : "flex-row"} items-end`}
                >
                  {!isMerchant && (
                    <img
                      src={getBackendImageUrl(backend_url, userData?.avatar)}
                      onError={(e) => {
                        e.target.src = "/default-avatar.svg";
                      }}
                      className="w-[32px] h-[32px] rounded-lg mb-1 shadow-sm border border-white"
                      alt="User Avatar"
                    />
                  )}
                  <div
                    className={`flex flex-col ${isMerchant ? "items-end" : "items-start"}`}
                  >
                    {item.images && (
                      <div className="mb-2 p-1 bg-white rounded-2xl shadow-lg border border-slate-100 group overflow-hidden">
                        <img
                          src={getBackendProductImageUrl(
                            backend_url,
                            item.images,
                          )}
                          onError={(e) => {
                            e.target.src = "/default-product.svg";
                          }}
                          className="max-w-[320px] rounded-xl group-hover:scale-105 transition-transform duration-500"
                          alt="Uploaded by user"
                        />
                      </div>
                    )}
                    {item.text && (
                      <div
                        className={`px-5 py-3 rounded-2xl text-[14px] font-[500] shadow-sm leading-relaxed ${
                          isMerchant
                            ? "bg-slate-900 text-white rounded-br-none shadow-slate-200"
                            : "bg-white text-slate-700 rounded-bl-none border border-slate-100"
                        }`}
                      >
                        {item.text}
                      </div>
                    )}
                    <span className="text-[10px] text-slate-300 font-[800] mt-1.5 px-1 uppercase tracking-tighter italic">
                      {format(item.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {/* Input Terminal */}
      <div className="p-6 bg-white border-t border-slate-100">
        <form
          className="flex items-center gap-4 bg-slate-50 p-2 pl-4 rounded-[22px] border border-slate-200 focus-within:border-indigo-500/50 focus-within:ring-4 focus-within:ring-indigo-500/1 transition-all"
          onSubmit={sendMessageHandler}
        >
          <div className="flex items-center">
            <input
              type="file"
              id="merchant-image"
              className="hidden"
              accept=".jpg,.jpeg,.png,.gif,.webp"
              onChange={handleImageUpload}
            />
            <label
              htmlFor="merchant-image"
              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all cursor-pointer shadow-none hover:shadow-sm"
            >
              <TfiGallery size={20} />
            </label>
          </div>

          <input
            type="text"
            required
            placeholder="System response entry..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1 bg-transparent py-2.5 outline-none text-[14px] font-[600] text-slate-800 placeholder:text-slate-300"
          />

          <button
            type="submit"
            className="h-[44px] px-6 flex items-center justify-center rounded-[18px] bg-slate-900 text-white font-[800] text-[13px] tracking-widest hover:bg-indigo-600 shadow-lg shadow-slate-200 active:scale-95 transition-all"
          >
            SEND
          </button>
        </form>
      </div>
    </div>
  );
};

export default DashboardMessages;
