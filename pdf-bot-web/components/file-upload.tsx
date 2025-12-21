'use client';

import { useState, useCallback } from 'react';
import { UploadCloud, FileText, Paperclip, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
    onUploadSuccess: (text: string) => void;
    backendUrl: string;
}

export default function FileUpload({ onUploadSuccess, backendUrl }: FileUploadProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const processFile = async (file: File) => {
        setError(null);

        // Validation
        if (file.type !== 'application/pdf') {
            setError('Only PDF files are allowed.');
            return;
        }
        if (file.size > 20 * 1024 * 1024) { // 20MB
            setError('File size must be less than 20MB.');
            return;
        }

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch(backendUrl, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                let errorMessage = 'Upload failed';
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.error || errorMessage;
                } catch (e) {
                    // Fallback to default if JSON parsing fails
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();
            if (data.text) {
                onUploadSuccess(data.text);
            } else {
                throw new Error('No text extracted from PDF');
            }
        } catch (err: any) {
            setError(err.message || 'Something went wrong');
        } finally {
            setIsUploading(false);
        }
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) processFile(file);
    };

    return (
        <div className="w-full max-w-lg mx-auto p-6 bg-white rounded-xl shadow-xl border border-gray-100">
            <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Upload Document
                </h2>
                <p className="text-gray-500 mt-2">Upload a PDF to start chatting with it.</p>
            </div>

            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                    "relative border-2 border-dashed rounded-xl p-10 transition-all duration-300 flex flex-col items-center justify-center gap-4 cursor-pointer",
                    isDragging ? "border-blue-500 bg-blue-50/50" : "border-gray-200 hover:border-blue-400 hover:bg-gray-50",
                    isUploading && "pointer-events-none opacity-50"
                )}
            >
                <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isUploading}
                />

                <div className={cn(
                    "p-4 rounded-full transition-colors",
                    isDragging ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-500"
                )}>
                    {isUploading && (
                        <div className="flex items-center gap-2 text-sm text-blue-600 animate-pulse">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Processing PDF...</span>
                        </div>
                    )}

                    {error && (
                        <div className="flex items-center gap-2 text-sm text-red-500 mt-2">
                            <AlertCircle className="w-4 h-4" />
                            <span>{error}</span>
                        </div>
                    )}
                    {!isUploading && !error && (
                        <UploadCloud className="w-8 h-8" />
                    )}
                </div>

                <div className="text-center">
                    <p className="text-sm font-medium text-gray-700">
                        {isUploading ? "Processing PDF..." : "Click to upload or drag and drop"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">PDF (up to 20MB)</p>
                </div>
            </div>
            {error && (
                <div className="mt-4 p-3 text-sm text-red-500 bg-red-50 rounded-lg text-center">
                    {error}
                </div>
            )}
        </div>
    );
}
