"use client";

import { useEffect, useRef, useState } from "react";
import "./AIAssistant.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const starters = [
  "Recommend packages for 50 guests",
  "I need a wedding catering menu",
  "How does the booking process work?",
];

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm CaterPro Assistant. Tell me about your event, guest count, budget, and food preferences. I'll help you explore suitable catering packages.",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text = input) {
    const message = text.trim();

    if (!message || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: message },
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: messages.map(({ role, content }) => ({ role, content })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "The assistant could not respond. Please try again.");
      }

      if (!data.reply) {
        throw new Error("The assistant returned an empty response. Please try again.");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError(err.message || "Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  return (
    <>
      {isOpen && (
        <section className="ai-chat-panel" aria-label="CaterPro Assistant chat">
          <header className="ai-chat-header">
            <div className="ai-chat-brand">
              <div className="ai-chat-avatar">C</div>
              <div>
                <h2>CaterPro Assistant</h2>
                <span><i /> Here to help with your event</span>
              </div>
            </div>

            <button
              type="button"
              className="ai-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
            >
              ×
            </button>
          </header>

          <div className="ai-chat-messages" aria-live="polite">
            <div className="ai-chat-date">YOUR CATERING COMPANION</div>

            {messages.map((item, index) => (
              <div
                className={`ai-message-row ${item.role === "user" ? "user" : "assistant"}`}
                key={`${item.role}-${index}`}
              >
                {item.role === "assistant" && (
                  <span className="ai-message-avatar">C</span>
                )}
                <div className="ai-message-bubble">{item.content}</div>
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="ai-starters">
                <p>Not sure where to start?</p>
                {starters.map((starter) => (
                  <button
                    type="button"
                    key={starter}
                    onClick={() => sendMessage(starter)}
                  >
                    {starter} <span>↗</span>
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="ai-message-row assistant">
                <span className="ai-message-avatar">C</span>
                <div className="ai-message-bubble ai-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {error && (
              <div className="ai-error" role="alert">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => {
                    const lastUserMessage = [...messages]
                      .reverse()
                      .find((item) => item.role === "user");
                    if (lastUserMessage) sendMessage(lastUserMessage.content);
                  }}
                  disabled={loading}
                >
                  Try again
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form className="ai-chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Describe your event..."
              aria-label="Message CaterPro Assistant"
              maxLength={2000}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              ➤
            </button>
          </form>

          <p className="ai-chat-disclaimer">
            Package recommendations are based on CaterPro listings. Availability is confirmed during booking.
          </p>
        </section>
      )}

      <button
        type="button"
        className={`ai-chat-toggle ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? "×" : <><span className="ai-toggle-spark">✦</span><span>Ask AI</span></>}
      </button>
    </>
  );
}
