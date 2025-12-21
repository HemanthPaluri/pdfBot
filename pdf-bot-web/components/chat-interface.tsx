'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Send, User, Bot, RotateCcw, AlertCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils'; // Not strictly needed if classes are standard but good practice

interface ChatInterfaceProps {
    pdfText: string;
    onReset: () => void;
    backendUrl: string;
}

export default function ChatInterface({ pdfText, onReset, backendUrl }: ChatInterfaceProps) {
    const { messages, sendMessage, status, error, regenerate } = useChat({
        transport: new DefaultChatTransport({
            api: backendUrl,
            body: {
                context: pdfText,
            },
        }),
    });

    const isLoading = status === 'submitted' || status === 'streaming';

    const [input, setInput] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInput(e.target.value);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;
        sendMessage({ text: input });
        setInput('');
    };

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex flex-col h-[80vh] w-full max-w-2xl mx-auto bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white z-10">
                <div>
                    <h2 className="font-bold text-gray-800">PDF Assistant</h2>
                    <p className="text-xs text-green-500 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        Online & Ready
                    </p>
                </div>
                <button
                    onClick={onReset}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    title="Upload new PDF"
                >
                    <RotateCcw className="w-5 h-5" />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gray-50/50">
                {messages.length === 0 && (
                    <div className="text-center text-gray-400 mt-20">
                        <Bot className="w-12 h-12 mx-auto mb-3 opacity-20" />
                        <p>Ask me anything about your document!</p>
                    </div>
                )}

                {messages.map((m) => (
                    <div
                        key={m.id}
                        className={cn(
                            "flex gap-3 max-w-[85%]",
                            m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                        )}
                    >
                        <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                            m.role === 'user' ? "bg-blue-600 text-white" : "bg-emerald-600 text-white"
                        )}>
                            {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                        </div>

                        <div className={cn(
                            "p-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                            m.role === 'user'
                                ? "bg-blue-600 text-white rounded-tr-none"
                                : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
                        )}>
                            {m.parts.map((part, i) => (
                                part.type === 'text' ? <span key={i}>{part.text}</span> : null
                            ))}
                        </div>
                    </div>
                ))}

                {error && (
                    <div className="flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100 mb-4">
                        <AlertCircle className="w-4 h-4 ml-2" />
                        <span>{error.message || 'An error occurred. Please try again.'}</span>
                        <button
                            onClick={() => regenerate()}
                            className="ml-auto text-xs underline hover:no-underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {isLoading && (
                    <div className="flex gap-3 max-w-[85%] mr-auto">
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Bot className="w-5 h-5" />
                        </div>
                        <div className="p-4 bg-white rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                            <div className="flex space-x-2">
                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-0"></div>
                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-150"></div>
                                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-300"></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-gray-100">
                <div className="relative flex items-center">
                    <input
                        className="w-full p-4 pr-12 rounded-xl bg-gray-50 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-gray-400"
                        value={input}
                        onChange={handleInputChange}
                        placeholder="Type your question..."
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </form>
        </div>
    );
}
