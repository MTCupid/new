import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Send, Mic, MicOff, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { api } from '../services/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  detected_intent?: string;
  suggested_actions?: Array<{
    label: string;
    action_type: string;
    payload: any;
  }>;
  timestamp: string;
}

export const ChatPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<number | null>(null); // message index currently speaking
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Load preset query from URL params (e.g. from hero search)
  useEffect(() => {
    const query = searchParams.get('query');
    if (query) {
      handleSendMessage(query);
    }
  }, [searchParams]);

  // Setup Web Speech API Synthesis
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Setup Web Speech API Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.lang = i18n.language === 'hi' ? 'hi-IN' : i18n.language === 'ta' ? 'ta-IN' : 'en-IN';
        
        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputMessage(transcript);
          setIsRecording(false);
        };
        
        rec.onerror = (e: any) => {
          console.error("Speech recognition error", e);
          setIsRecording(false);
        };
        
        rec.onend = () => {
          setIsRecording(false);
        };
        
        recognitionRef.current = rec;
      }
    }
  }, [i18n.language]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    const text = textToSend.trim();
    if (!text) return;

    setInputMessage('');
    const userMsg: Message = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      // Build session history for multi-turn context
      const history = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await api.sendChatMessage(text, history, i18n.language, '/chat');
      if (res.success && res.data) {
        const assistantMsg: Message = {
          role: 'assistant',
          content: res.data.reply,
          detected_intent: res.data.detected_intent,
          suggested_actions: res.data.suggested_actions || [],
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, assistantMsg]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in this browser. Please use Chrome or Edge.");
      return;
    }
    
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      recognitionRef.current.start();
    }
  };

  const handleSpeakText = (text: string, index: number) => {
    if (!synthRef.current) return;

    if (isSpeaking === index) {
      synthRef.current.cancel();
      setIsSpeaking(null);
    } else {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = i18n.language === 'hi' ? 'hi-IN' : i18n.language === 'ta' ? 'ta-IN' : 'en-US';
      utterance.onend = () => {
        setIsSpeaking(null);
      };
      setIsSpeaking(index);
      synthRef.current.speak(utterance);
    }
  };

  const handleActionChipClick = (action: any) => {
    const { action_type, payload } = action;
    
    if (action_type === 'document_checklist') {
      navigate(`/services/${payload.service_id}/documents`);
    } else if (action_type === 'complaint_fill') {
      // Navigate to new complaint page with prefilled description
      navigate(`/complaints/new?description=${encodeURIComponent(payload.description || '')}&category=${encodeURIComponent(payload.category || '')}`);
    } else if (action_type === 'scheme_quiz') {
      navigate('/schemes');
    } else if (action_type === 'link') {
      if (payload.route) {
        navigate(payload.route);
      } else if (payload.url) {
        window.open(payload.url, '_blank');
      }
    } else if (action_type === 'chat_preset') {
      handleSendMessage(payload.text);
    }
  };

  const starterPrompts = [
    { label: "How to update Aadhaar?", text: "How do I update my Aadhaar address?" },
    { label: "Ration card process", text: "How do I apply for a new ration card?" },
    { label: "Report a streetlight issue", text: "I want to report a broken streetlight" },
    { label: "Check welfare schemes", text: "What welfare schemes are available for farmers?" }
  ];

  return (
    <div className="chat-page flex flex-col" style={{ height: 'calc(100vh - 110px)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* Messages Window */}
      <div className="chat-window flex-1 card" style={{
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        padding: '20px',
        backgroundColor: 'var(--color-surface)',
        borderRadius: '24px'
      }}>
        {messages.length === 0 && (
          <div style={{
            margin: 'auto',
            textAlign: 'center',
            maxWidth: '500px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            alignItems: 'center'
          }}>
            <div style={{
              width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'rgba(27,75,67,0.1)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Sparkles size={30} className="pulse" />
            </div>
            <h3 style={{ fontSize: '20px' }}>Talk to SevaSaathi AI</h3>
            <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
              Describe your government procedure queries, scheme eligibility, or report municipal issues in plain language.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', width: '100%', marginTop: '16px' }}>
              {starterPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(p.text)}
                  style={{
                    padding: '12px', fontSize: '12px', textAlign: 'left', borderRadius: '12px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)', cursor: 'pointer', fontWeight: 600, color: 'var(--color-text-primary)'
                  }}
                  className="dropdown-item"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '80%',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start'
            }}
          >
            {/* Message Bubble */}
            <div style={{
              padding: '16px 20px',
              borderRadius: '20px',
              borderTopRightRadius: msg.role === 'user' ? '4px' : '20px',
              borderTopLeftRadius: msg.role === 'assistant' ? '4px' : '20px',
              backgroundColor: msg.role === 'user' ? 'var(--color-primary)' : 'var(--color-bg)',
              color: msg.role === 'user' ? '#FFFFFF' : 'var(--color-text-primary)',
              border: msg.role === 'user' ? 'none' : '1px solid var(--color-border)',
              position: 'relative'
            }}>
              <p style={{ margin: 0, fontSize: '15px', whiteSpace: 'pre-wrap' }}>{msg.content}</p>
              
              {/* Speak/Read-aloud Button for Assistant */}
              {msg.role === 'assistant' && synthRef.current && (
                <button
                  onClick={() => handleSpeakText(msg.content, index)}
                  style={{
                    position: 'absolute', right: '-35px', top: '10px', background: 'none', border: 'none', color: 'var(--color-text-secondary)', cursor: 'pointer', padding: '4px'
                  }}
                  title="Read Aloud"
                >
                  {isSpeaking === index ? <VolumeX size={16} style={{ color: 'var(--color-accent)' }} /> : <Volume2 size={16} />}
                </button>
              )}
            </div>

            {/* Smart Action Chips */}
            {msg.role === 'assistant' && msg.suggested_actions && msg.suggested_actions.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                {msg.suggested_actions.map((act, aIdx) => (
                  <button
                    key={aIdx}
                    onClick={() => handleActionChipClick(act)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '20px',
                      backgroundColor: 'var(--color-surface)',
                      border: '1px solid var(--color-accent)',
                      color: 'var(--color-accent)',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-sm)',
                      transition: 'background-color 0.2s'
                    }}
                    className="action-chip"
                  >
                    🚀 {act.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div style={{
              padding: '16px 20px', borderRadius: '20px', borderTopLeftRadius: '4px', backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-border)'
            }}>
              <div className="flex gap-2 align-center">
                <span className="pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-text-secondary)' }}></span>
                <span className="pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-text-secondary)', animationDelay: '0.2s' }}></span>
                <span className="pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-text-secondary)', animationDelay: '0.4s' }}></span>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef}></div>
      </div>

      {/* Input controls */}
      <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputMessage); }} style={{
        display: 'flex', gap: '12px', alignItems: 'center', padding: '8px', backgroundColor: 'var(--color-surface)', borderRadius: '20px', border: '1px solid var(--color-border)'
      }}>
        
        {/* Mic Toggle Button */}
        <button
          type="button"
          onClick={handleVoiceInput}
          style={{
            width: '45px', height: '45px', borderRadius: '50%', border: 'none', backgroundColor: isRecording ? 'var(--color-error)' : 'var(--color-bg)', color: isRecording ? '#FFF' : 'var(--color-text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
          title={isRecording ? "Stop Recording" : "Start Voice Input"}
        >
          {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
        </button>

        <input
          type="text"
          placeholder={isRecording ? "Listening..." : t('search_placeholder')}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          disabled={isRecording}
          style={{
            flex: 1, border: 'none', background: 'none', fontSize: '15px', padding: '12px 4px', outline: 'none', color: 'var(--color-text-primary)'
          }}
        />

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '45px', height: '45px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <Send size={18} />
        </button>
      </form>

    </div>
  );
};
export default ChatPage;
