# ============================================================
# main.py — FastAPI ML Service
# This is a Python web server that receives CSV files and a
# chosen model type, trains the model, and returns results.
# The Node.js backend calls this service internally.
# ============================================================

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
import io
import json

# Import our custom training logic (defined in trainer.py)
from utils.trainer import train_model, get_column_info

# Create the FastAPI app instance
# FastAPI automatically generates docs at /docs (visit it in browser!)
app = FastAPI(
    title="ML Model Training Service",
    description="Upload CSV → Train ML Model → Get Results",
    version="1.0.0"
)

# -------------------------------------------------------
# CORS Middleware
# Allows the frontend (React) and backend (Node.js) to
# talk to this Python service without browser blocking
# -------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # In production, replace * with your actual domains
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------------------------------
# Route: GET /
# Health check — just to confirm the service is running
# -------------------------------------------------------
@app.get("/")
def root():
    return {"status": "ML Service is running ✅"}


# -------------------------------------------------------
# Route: POST /analyze
# Accepts a CSV file, reads it, and returns:
# - column names
# - column data types
# - first 5 rows (preview)
# - basic stats (min, max, mean per column)
# This helps the frontend show the user what's in their dataset
# before training starts.
# -------------------------------------------------------
@app.post("/analyze")
async def analyze_csv(file: UploadFile = File(...)):
    try:
        # Read the uploaded file bytes and decode as text
        contents = await file.read()
        
        # Parse the bytes into a pandas DataFrame (like an Excel sheet in Python)
        df = pd.read_csv(io.StringIO(contents.decode("utf-8")))
        
        # Get column info using our helper function
        column_info = get_column_info(df)
        
        # Return analysis results as JSON
        return {
            "success": True,
            "rows": len(df),
            "columns": len(df.columns),
            "column_info": column_info,
            # .head(5) gets first 5 rows, .to_dict() converts to JSON-friendly format
            "preview": df.head(5).fillna("").to_dict(orient="records"),
        }
    except Exception as e:
        # If something goes wrong, return a 400 error with the message
        raise HTTPException(status_code=400, detail=f"Error reading CSV: {str(e)}")


# -------------------------------------------------------
# Route: POST /train
# The main endpoint. Accepts:
# - file: the CSV dataset
# - target_column: which column to predict (e.g., "price")
# - model_type: "linear_regression", "logistic_regression", or "random_forest"
# Returns metrics, feature importances, and chart data
# -------------------------------------------------------
@app.post("/train")
async def train(
    file: UploadFile = File(...),
    target_column: str = Form(...),      # Form(...) means this field is required
    model_type: str = Form(...)
):
    try:
        # Read and parse CSV
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode("utf-8")))
        
        # Validate that the target column actually exists in the CSV
        if target_column not in df.columns:
            raise HTTPException(
                status_code=400,
                detail=f"Column '{target_column}' not found. Available: {list(df.columns)}"
            )
        
        # Validate model type is one we support
        supported_models = ["linear_regression", "logistic_regression", "random_forest"]
        if model_type not in supported_models:
            raise HTTPException(
                status_code=400,
                detail=f"Model '{model_type}' not supported. Choose from: {supported_models}"
            )
        
        # Call our trainer utility — this does the actual ML work
        result = train_model(df, target_column, model_type)
        
        return {
            "success": True,
            "model_type": model_type,
            "target_column": target_column,
            **result   # Unpack all result keys (metrics, charts, etc.) into response
        }
        
    except HTTPException:
        raise  # Re-raise HTTP errors as-is
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")
