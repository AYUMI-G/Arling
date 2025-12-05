import React, { useState, useRef, useEffect } from 'react';
import './App.css';

const ChatWindow = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMascotHovered, setIsMascotHovered] = useState(false);
  const [ws, setWs] = useState(null);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Инициализация WebSocket соединения
  useEffect(() => {
    const websocket = new WebSocket('ws://localhost:12345');
    
    websocket.onopen = () => {
      console.log('WebSocket connected');
    };
    
    websocket.onmessage = (event) => {
      const messageData = JSON.parse(event.data);
      
      // Создаем сообщение на основе типа из WebSocket
      const newMessage = {
        id: Date.now(),
        text: messageData.text,
        sender: messageData.type === 'user' ? 'user' : 'ai'
      };
      
      setMessages(prev => [...prev, newMessage]);
      setIsLoading(false);
    };
    
    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    websocket.onclose = () => {
      console.log('WebSocket disconnected');
    };
    
    setWs(websocket);
    
    // Очистка при размонтировании
    return () => {
      websocket.close();
    };
  }, []);

  const handleSendMessage = () => {
    if (inputText.trim() === '' || !ws) return;

    const userMessage = {
      id: Date.now(),
      text: inputText,
      sender: 'user'
    };

    // Отправляем сообщение на сервер через WebSocket
    ws.send(inputText);
    
    // Добавляем сообщение пользователя сразу для лучшего UX
    setInputText('');
    setIsLoading(true);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getMessageBubbleClass = (sender) => {
    return sender === 'user' ? 'message-bubble message-bubble--user' : 'message-bubble message-bubble--ai';
  };

  const getButtonClass = () => {
    let baseClass = 'message_button send-button';
    if (isLoading || inputText.trim() === '' || !ws) {
      baseClass += ' send-button--disabled';
    }
    return baseClass;
  };

  return (
    <div className="app-container">
      {/* Левая колонка - Чат */}
      <div className="chat-area">
        {/* Шапка темно-синяя */}
        <div className="chat-header">
          <div className="header-content">
            <div className="app-title">
              Arling
            </div>
            <div className="avatar">
              A
            </div>
          </div>
        </div>

        {/* Заголовок чата */}
        <div className="chat-title-section">
          <div className="title-content">
            <div className="status-indicator"></div>
            <div>
              <div className="agent-title">
                Arling AI agent
              </div>
              <div className="agent-subtitle">
                Попробуйте прямо сейчас!
              </div>
            </div>
          </div>
        </div>

        {/* Область сообщений */}
        <div className="messages-container">
          {messages.length === 0 && (
            <div className="empty-chat-message">
              Чтобы начать общение с ИИ, нужно поздороваться 
            </div>
          )}
          
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message-row ${message.sender === 'user' ? 'message-row--user' : 'message-row--ai'}`}
            >
              <div className={getMessageBubbleClass(message.sender)}>
                {message.text}
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="message-row message-row--ai">
              <div className="loading-indicator">
                <div className="loading-dots">
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="loading-dot"
                      style={{ animationDelay: `${i * 0.16}s` }}
                    />
                  ))}
                </div>
                <span className="loading-text">
                  Печатает...
                </span>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Область ввода */}
        <div className="input-container">
          <div className="input-wrapper">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Введите ваше сообщение..."
              rows={2}
              className="message_input text-input"
            />
            <button 
              onClick={handleSendMessage}
              disabled={isLoading || inputText.trim() === '' || !ws}
              className={getButtonClass()}
            >
              {isLoading ? '...' : 'Отправить'}
            </button>
          </div>
        </div>
      </div>

      {/* Правая колонка - Область маскота */}
      <div className="mascot-area">
        <img 
          src="images\image (5).jpeg"
          alt="Маскот"
          className={`mascot-image ${isMascotHovered ? 'mascot-image--hovered' : ''}`}
          onMouseEnter={() => setIsMascotHovered(true)}
          onMouseLeave={() => setIsMascotHovered(false)}
          onClick={() => alert('Маскот активирован!')}
        />
      </div>
    </div>
  );
};

export default ChatWindow;