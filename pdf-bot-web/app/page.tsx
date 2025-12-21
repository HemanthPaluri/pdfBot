'use client';

import { useState } from 'react';
import FileUpload from '@/components/file-upload';
import ChatInterface from '@/components/chat-interface';

export default function Home() {
  const [pdfText, setPdfText] = useState<string | null>(null);

  const handleUploadSuccess = (text: string) => {
    setPdfText(text);
  };

  const handleReset = () => {
    setPdfText(null);
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      {!pdfText ? (
        <FileUpload onUploadSuccess={handleUploadSuccess} />
      ) : (
        <ChatInterface pdfText={pdfText} onReset={handleReset} />
      )}
    </main>
  );
}
