import { useState } from "react";
import "./ChatInterface.css";

function ChatInterface() {
  const [messages, setMessages] = useState([
    { text: "Hi! How can I help you?", sender: "bot" },
  ]);
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const sendMessage = () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { text: input, sender: "user" }];
    setMessages(newMessages);

    fetch("http://localhost:5000/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: input }),
    })
      .then((res) => res.json())
      .then((data) => {
        setMessages((prev) => [...prev, { text: data.answer, sender: "bot" }]);
      })
      .catch(() => {
        setMessages((prev) => [
          ...prev,
          { text: "Error talking to server", sender: "bot" },
        ]);
      });

    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleFileUpload = () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append("file", selectedFile);
    fetch("http://localhost:5000/upload", {
      method: "POST",
      body: formData,
    })
      .then((res) => res.json())
      .then(() => {
        setMessages((prev) => [
          ...prev,
          { text: `✅ File uploaded: ${selectedFile.name}`, sender: "bot" },
        ]);
      })
      .catch(() => {
        setMessages((prev) => [
          ...prev,
          { text: "❌ Failed to upload file", sender: "bot" },
        ]);
      });
  };

  return (
    <div>
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`chat-bubble ${msg.sender === "user" ? "user" : "bot"}`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
        />
        <button onClick={sendMessage} className="send-button">
          Send
        </button>
      </div>

      <div className="chat-input-area" style={{ marginTop: "12px" }}>
        <input type="file" onChange={handleFileChange} />
        <button onClick={handleFileUpload} className="send-button">
          Upload PDF
        </button>
      </div>
    </div>
  );
}

export default ChatInterface;
