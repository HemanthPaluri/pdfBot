import { NextRequest, NextResponse } from 'next/server';
const pdf = require('pdf-parse');

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        if (file.type !== 'application/pdf') {
            return NextResponse.json({ error: 'Invalid file type. Only PDF allowed.' }, { status: 400 });
        }

        // Convert to buffer for pdf-parse
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const data = await pdf(buffer);

        // Return extracted text
        return NextResponse.json({
            text: data.text,
            info: data.info,
            pages: data.numpages
        });

    } catch (error: any) {
        console.error('Error processing PDF:', error);

        let errorMessage = 'Failed to process PDF';
        if (error.name === 'UnknownErrorException') {
            errorMessage = 'Could not parse this PDF file. It might be corrupted or password protected.';
        }

        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}
