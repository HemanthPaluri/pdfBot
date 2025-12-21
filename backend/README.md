# Python Backend for PDF Bot

This directory contains the Python FastAPI backend implementation for the PDF Bot application.

## Prerequisites

- Python 3.8 or higher
- pip (Python package installer)

## Setup Instructions

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Create a virtual environment:**
    ```bash
    python3 -m venv venv
    ```

3.  **Activate the virtual environment:**
    - On macOS/Linux:
        ```bash
        source venv/bin/activate
        ```
    - On Windows:
        ```bash
        venv\Scripts\activate
        ```

4.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

5.  **Environment Configuration:**
    Create a `.env` file in the `backend` directory (or copy it from the root) and ensure your OpenAI API key is set:
    ```
    OPENAI_API_KEY=your_sk_key_here
    ```

## Running the Server

Start the development server:

```bash
uvicorn main:app --reload
```

The server will start at `http://127.0.0.1:8000`.

## API Endpoints

-   `POST /api/upload`: Uploads a PDF and returns extracted text.
-   `POST /api/chat`: Streams chat responses based on PDF context.

## Connecting Frontend

To use this backend with your frontend, you will need to update your frontend configuration to point requests to `http://127.0.0.1:8000` instead of the local Next.js API routes, or configure a proxy in `next.config.ts`.
