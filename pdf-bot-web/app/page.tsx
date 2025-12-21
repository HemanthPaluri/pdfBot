'use client';

import { useState } from 'react';
import FileUpload from '@/components/file-upload';
import ChatInterface from '@/components/chat-interface';
import { cn } from '@/lib/utils';
import { Server, Zap } from 'lucide-react';

type BackendType = 'node' | 'python';

export default function Home() {
  const [pdfText, setPdfText] = useState<string | null>(null);
  const [backendType, setBackendType] = useState<BackendType>('node');

  const handleUploadSuccess = (text: string) => {
    setPdfText(text);
  };

  const handleReset = () => {
    setPdfText(null);
  };

  const STRATEGIES = {
    node: {
      name: 'Node.js',
      uploadUrl: '/api/upload',
      chatUrl: '/api/chat',
      icon: Zap,
      description: 'Built-in Next.js API Routes',
      color: 'bg-green-100 text-green-700 border-green-200'
    },
    python: {
      name: 'Python',
      uploadUrl: 'http://localhost:8000/api/upload',
      chatUrl: 'http://localhost:8000/api/chat',
      icon: Server,
      description: 'FastAPI External Server',
      color: 'bg-blue-100 text-blue-700 border-blue-200'
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header with Toggle */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <h1 className="font-bold text-xl text-gray-800">PDF Bot</h1>

        <div className="flex bg-gray-100 p-1 rounded-lg">
          {(Object.keys(STRATEGIES) as BackendType[]).map((type) => {
            const strategy = STRATEGIES[type];
            const Icon = strategy.icon;
            const isActive = backendType === type;

            return (
              <button
                key={type}
                onClick={() => setBackendType(type)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                )}
              >
                <Icon className={cn("w-4 h-4", isActive ? "text-blue-600" : "text-gray-400")} />
                {strategy.name}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        {/* Connection Status Indicator for Python */}
        {backendType === 'python' && (
          <div className="mb-6 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-xs font-medium border border-blue-100 animate-fade-in flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            Targeting FastAPI: http://localhost:8000
          </div>
        )}

        {!pdfText ? (
          <FileUpload
            onUploadSuccess={handleUploadSuccess}
            backendUrl={STRATEGIES[backendType].uploadUrl}
          />
        ) : (
          <ChatInterface
            pdfText={pdfText}
            onReset={handleReset}
            backendUrl={STRATEGIES[backendType].chatUrl}
          />
        )}
      </main>
    </div>
  );
}
