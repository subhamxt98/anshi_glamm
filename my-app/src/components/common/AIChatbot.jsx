import React, { useState } from 'react';
import axios from 'axios';
import './css/aiChatbot.css';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    const userMsg = message;
    setChat((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setMessage('');
    setLoading(true);

    try {
      const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      console.log("📤 Sending message to Backend:", userMsg);
      
      const { data } = await axios.post(`${API}/ai/recommend`, { message: userMsg });
      
      console.log("📥 Backend Response:", data);

      let botText = data.products.length > 0 
        ? "Here are some products I found for you:" 
        : "Sorry, no products matched your requirement.";

      setChat((prev) => [...prev, { sender: 'bot', text: botText, products: data.products }]);
    } catch (error) {
      console.error("❌ Chatbot Error:", error);
      
      // ✅ YAHAN ALERT LAGAYA HAI ERROR DIKHANE KE LIYE
      const exactError = error.response?.data?.error || error.response?.data?.details || error.message;
      alert("Backend Error: " + exactError);

      setChat((prev) => [...prev, { sender: 'bot', text: "Sorry, I am facing some issues right now." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-chatbot-container">
      <button className="ai-chat-btn" onClick={() => setIsOpen(!isOpen)}>
        <i className="bi bi-chat-dots-fill"></i>
      </button>

      {isOpen && (
        <div className="ai-chat-window">
          <div className="ai-chat-header">
            <h4>AI Beauty Assistant</h4>
            <button onClick={() => setIsOpen(false)}><i className="bi bi-x-lg"></i></button>
          </div>
          <div className="ai-chat-body">
            {chat.length === 0 && (
              <p className="ai-welcome">Hi! I'm your beauty assistant. Ask me for any product (e.g., "Show me lipsticks under 1000").</p>
            )}
            {chat.map((msg, idx) => (
              <div key={idx} className={`ai-msg ${msg.sender}`}>
                <p>{msg.text}</p>
                {msg.products && msg.products.length > 0 && (
                  <div className="ai-products">
                    {msg.products.map(p => (
                      <div key={p._id} className="ai-product-card">
                        <img src={p.image} alt={p.name} />
                        <div>
                          <h5>{p.name}</h5>
                          <span>₹{p.price}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && <p className="ai-typing">AI is typing...</p>}
          </div>
          <form className="ai-chat-input" onSubmit={handleSend}>
            <input 
              type="text" 
              placeholder="E.g., lipstick under 1000..." 
              value={message} 
              onChange={(e) => setMessage(e.target.value)} 
            />
            <button type="submit"><i className="bi bi-send-fill"></i></button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AIChatbot;