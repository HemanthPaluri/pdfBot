import os
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel
from pypdf import PdfReader
from openai import OpenAI
from dotenv import load_dotenv
import io

# Load environment variables
load_dotenv()

app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    context: Optional[str] = ""

@app.post("/api/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        return JSONResponse(
            status_code=400,
            content={"error": "Invalid file type. Only PDF allowed."}
        )
    
    try:
        # Read file content
        contents = await file.read()
        pdf_file = io.BytesIO(contents)
        reader = PdfReader(pdf_file)
        
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
            
        return {
            "text": text,
            "info": reader.metadata,
            "pages": len(reader.pages)
        }
    except Exception as e:
        print(f"Error processing PDF: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={"error": "Failed to process PDF"}
        )

@app.post("/api/chat")
async def chat(request: ChatRequest):
    try:
        truncated_context = request.context[:20000] if request.context else ""
        
        system_prompt = f"""You are a helpful PDF assistant. 
    Use the following content from a PDF document to answer the user's questions. 
    If the answer is not in the content, say you don't know.
    
    --- PDF CONTENT ---
    {truncated_context}
    --- END PDF CONTENT ---
    """
        
        # Convert Pydantic models to dicts for OpenAI
        messages = [{"role": m.role, "content": m.content} for m in request.messages]
        
        def generate_response():
            stream = client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    *messages
                ],
                stream=True
            )
            
            for chunk in stream:
                if chunk.choices[0].delta.content is not None:
                    # Yield content directly for simple streaming
                    yield chunk.choices[0].delta.content

        return StreamingResponse(generate_response(), media_type="text/plain")

    except Exception as e:
        print(f"Error in chat route: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
