# PDF Bot

A modern AI-powered PDF assistant that allows you to chat with your documents. This project supports a dual-backend architecture, allowing you to switch between a Node.js (Next.js) backend and a Python (FastAPI) backend directly from the UI.

## Architecture

-   **Frontend**: Next.js 14, Tailwind CSS, Vercel AI SDK.
-   **Backend 1 (Node.js)**: Built-in Next.js API Routes (`/api/...`).
-   **Backend 2 (Python)**: FastAPI, Uvicorn, PyPDF, OpenAI (`http://localhost:8000`).

## Prerequisites

-   Node.js 18+ and npm
-   Python 3.8+ and pip
-   OpenAI API Key

## Setup & Running

You will need two terminal windows to run the full stack (if using the Python backend).

### Terminal 1: Frontend (Next.js)

1.  Navigate to the web directory:
    ```bash
    cd pdf-bot-web
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Set up environment variables:
    Create a `.env` file referencing `.env.example` and add your OpenAI key:
    ```env
    OPENAI_API_KEY=sk-...
    ```

4.  Run the frontend server:
    ```bash
    npm run dev
    ```
    The app will be available at [http://localhost:3000](http://localhost:3000).

### Terminal 2: Backend (Python)

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```

2.  Create and activate a virtual environment:
    ```bash
    # macOS/Linux
    python3 -m venv venv
    source venv/bin/activate

    # Windows
    python -m venv venv
    venv\Scripts\activate
    ```

3.  Install Python dependencies:
    ```bash
    pip install -r requirements.txt
    ```

4.  Set up environment variables:
    Create a `.env` file in the `backend` folder and add your OpenAI key:
    ```env
    OPENAI_API_KEY=sk-...
    ```

5.  Run the backend server:
    ```bash
    uvicorn main:app --reload
    ```
    The server will start at `http://localhost:8000`.

## Using the App

1.  Open [http://localhost:3000](http://localhost:3000).
2.  Use the **Toggle Switch** in the top header to choose your backend:
    -   **Node.js**: Uses the serverless API routes within Next.js.
    -   **Python**: Connects to the local FastAPI server.
3.  Upload a PDF and start chatting!
