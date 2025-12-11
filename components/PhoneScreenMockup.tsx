'use client'

const styles = `
  .phone-mockup-container {
    width: 100%;
    height: 100%;
    background: white;
    display: flex;
    flex-direction: column;
    font-family: system-ui, -apple-system, sans-serif;
    overflow: hidden;
  }

  .phone-header {
    background: #25d366;
    color: white;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }

  .phone-header-avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #ccc;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: bold;
  }

  .phone-header-info {
    flex: 1;
  }

  .phone-header-title {
    font-weight: 600;
    font-size: 16px;
    margin: 0;
  }

  .phone-header-status {
    font-size: 12px;
    color: #c8e6c9;
    margin: 0;
  }

  .phone-header-icons {
    display: flex;
    gap: 8px;
    font-size: 18px;
  }

  .phone-messages {
    flex: 1;
    overflow-y: auto;
    background: #f0f0f0;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .message-row {
    display: flex;
    margin-bottom: 8px;
  }

  .message-row.client {
    justify-content: flex-end;
  }

  .message-row.bot {
    justify-content: flex-start;
  }

  .message-bubble {
    padding: 8px 12px;
    border-radius: 18px;
    max-width: 70%;
    word-wrap: break-word;
    font-size: 13px;
    line-height: 1.3;
  }

  .message-bubble.client {
    background: #dcf8c6;
  }

  .message-bubble.bot {
    background: white;
    border: 1px solid #ddd;
  }

  .message-status {
    font-weight: 600;
    margin-bottom: 4px;
  }

  .message-status-label {
    font-size: 12px;
    margin-bottom: 4px;
  }

  .message-status-value {
    color: #2196F3;
  }

  .phone-input {
    background: white;
    border-top: 1px solid #ddd;
    padding: 12px;
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .phone-input-btn {
    color: #25d366;
    font-size: 18px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
  }

  .phone-input-field {
    flex: 1;
    padding: 8px 12px;
    background: #f0f0f0;
    border-radius: 20px;
    font-size: 13px;
    outline: none;
    border: none;
    font-family: inherit;
  }

  .phone-input-field::placeholder {
    color: #999;
  }
`

export default function PhoneScreenMockup() {
  return (
    <>
      <style>{styles}</style>
      <div className="phone-mockup-container">
        {/* WhatsApp Header */}
        <div className="phone-header">
          <div className="phone-header-avatar">X</div>
          <div className="phone-header-info">
            <div className="phone-header-title">Xoli Support</div>
            <div className="phone-header-status">En ligne</div>
          </div>
          <div className="phone-header-icons">
            <span>📞</span>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="phone-messages">
          {/* Client Message */}
          <div className="message-row client">
            <div className="message-bubble client">
              Bonjour, j'ai une question sur ma commande
            </div>
          </div>

          {/* Bot Response */}
          <div className="message-row bot">
            <div className="message-bubble bot">
              Bonjour! 👋 Merci de nous contacter. Je suis Xoli, l'assistant IA. Comment puis-je vous aider?
            </div>
          </div>

          {/* Client Message */}
          <div className="message-row client">
            <div className="message-bubble client">
              Ma commande #12345 n'a pas été livrée
            </div>
          </div>

          {/* Bot Response */}
          <div className="message-row bot">
            <div className="message-bubble bot">
              Je vais vérifier votre commande. Un instant...
            </div>
          </div>

          {/* Bot Response with status */}
          <div className="message-row bot">
            <div className="message-bubble bot">
              <div className="message-status">📦 Commande #12345</div>
              <div className="message-status-label">
                Status: <span className="message-status-value">En transit</span>
              </div>
              <div style={{ fontSize: '12px' }}>Livraison prévue: 09 Déc</div>
            </div>
          </div>

          {/* Client Message */}
          <div className="message-row client">
            <div className="message-bubble client">
              Merci! Quand exactement?
            </div>
          </div>

          {/* Bot Response */}
          <div className="message-row bot">
            <div className="message-bubble bot">
              Entre 14h et 18h demain. SMS 30 min avant.
            </div>
          </div>

          {/* Client Message */}
          <div className="message-row client">
            <div className="message-bubble client">
              Parfait, merci beaucoup! 😊
            </div>
          </div>

          {/* Bot Response */}
          <div className="message-row bot">
            <div className="message-bubble bot">
              De rien! Y a-t-il autre chose?
            </div>
          </div>
        </div>

        {/* Input Area */}
        <div className="phone-input">
          <button className="phone-input-btn">+</button>
          <input
            type="text"
            placeholder="Message..."
            className="phone-input-field"
            readOnly
          />
          <button className="phone-input-btn">📎</button>
          <button className="phone-input-btn">🎤</button>
        </div>
      </div>
    </>
  )
}
