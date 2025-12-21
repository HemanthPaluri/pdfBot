import { openai } from '@ai-sdk/openai';
import { streamText, convertToCoreMessages } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
    try {
        const { messages, context } = await req.json();

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return new Response(JSON.stringify({ error: 'No messages provided' }), { status: 400 });
        }

        const truncatedContext = context ? context.slice(0, 20000) : '';

        const systemPrompt = `You are a helpful PDF assistant. 
    Use the following content from a PDF document to answer the user's questions. 
    If the answer is not in the content, say you don't know.
    
    --- PDF CONTENT ---
    ${truncatedContext}
    --- END PDF CONTENT ---
    `;

        const result = await streamText({
            model: openai('gpt-4o'),
            system: systemPrompt,
            messages: convertToCoreMessages(messages),
        });
        const finalResponse = result.toTextStreamResponse()
        if (result instanceof Error || finalResponse.type === 'error') {
            throw finalResponse;
        }
        return finalResponse;
    } catch (error: any) {
        console.error('Error in chat route:', error);

        let status = 500;
        let message = 'Failed to process chat message';

        // Check for specific error types
        const errorName = error.name;
        const errorMessage = error.message?.toLowerCase() || '';

        // OpenAI specific or SDK specific errors
        if (errorName === 'AI_LoadAPIKeyError' || errorMessage.includes('api key')) {
            status = 401;
            message = 'Invalid or missing OpenAI API Key';
        } else if (errorMessage.includes('insufficient_quota') || errorMessage.includes('quota')) {
            status = 429;
            message = 'OpenAI usage quota exceeded. Please check your billing details.';
        } else if (errorName === 'AI_InvalidPromptError') {
            status = 400;
            message = 'Invalid chat prompt.';
        }

        return new Response(JSON.stringify({ error: message }), {
            status,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
