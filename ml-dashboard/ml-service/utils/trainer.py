# ============================================================
# trainer.py — ML Training Logic
# This file contains all the machine learning code.
# It uses scikit-learn, the most popular Python ML library.
# ============================================================

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import (
    mean_squared_error, r2_score,          # for regression
    accuracy_score, classification_report   # for classification
)


def get_column_info(df: pd.DataFrame) -> list:
    """
    Analyze a DataFrame and return info about each column.
    This helps the user choose which column to predict.
    
    Args:
        df: pandas DataFrame (the uploaded CSV data)
    
    Returns:
        list of dicts, one per column
    """
    info = []
    for col in df.columns:
        col_data = df[col]
        info.append({
            "name": col,
            # dtype tells us if it's a number or text
            "dtype": str(col_data.dtype),
            # nunique = number of unique values (helps identify categorical cols)
            "unique_values": int(col_data.nunique()),
            # Count missing values so user knows data quality
            "missing": int(col_data.isnull().sum()),
            # Mark as numeric or categorical for the UI
            "is_numeric": bool(pd.api.types.is_numeric_dtype(col_data))
        })
    return info


def preprocess_dataframe(df: pd.DataFrame, target_column: str):
    """
    Clean and prepare the DataFrame for ML training.
    
    Steps:
    1. Drop rows with missing values
    2. Separate features (X) from target (y)
    3. Encode text columns as numbers (ML needs numbers)
    4. Scale features so no single feature dominates
    
    Args:
        df: raw DataFrame
        target_column: name of the column we want to predict
    
    Returns:
        X_train, X_test, y_train, y_test, feature_names
    """
    
    # Step 1: Drop rows with any missing values
    # A simple strategy — for production you'd use imputation instead
    df = df.dropna()
    
    # Step 2: Separate features (X) and target (y)
    # X = everything except the target column
    # y = the column we want to predict
    X = df.drop(columns=[target_column])
    y = df[target_column]
    
    # Step 3: Encode non-numeric (text/category) columns
    # ML models only understand numbers, not strings like "Male"/"Female"
    label_encoders = {}
    for col in X.columns:
        if X[col].dtype == "object":
            # LabelEncoder converts ["cat", "dog", "cat"] → [0, 1, 0]
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
            label_encoders[col] = le
    
    # Also encode target if it's categorical (for classification)
    target_encoder = None
    if y.dtype == "object":
        target_encoder = LabelEncoder()
        y = target_encoder.fit_transform(y.astype(str))
    
    # Save feature names before converting to numpy array
    feature_names = list(X.columns)
    
    # Step 4: Split into train (80%) and test (20%) sets
    # test_size=0.2 means 20% of data is held out for testing accuracy
    # random_state=42 makes the split reproducible (same split every run)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    # Step 5: Scale features (normalize to similar ranges)
    # Example: age (20-80) and salary (30000-200000) are on very different scales.
    # Scaling makes them comparable. This is important for Linear/Logistic Regression.
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)  # fit + transform on train
    X_test_scaled = scaler.transform(X_test)         # only transform on test (no fit!)
    
    return X_train_scaled, X_test_scaled, y_train, y_test, feature_names


def train_model(df: pd.DataFrame, target_column: str, model_type: str) -> dict:
    """
    Main training function. Preprocesses data, trains model, returns results.
    
    Args:
        df: the full dataset as a DataFrame
        target_column: which column to predict
        model_type: "linear_regression", "logistic_regression", or "random_forest"
    
    Returns:
        dict with metrics, chart data, and feature importances
    """
    
    # Preprocess the data
    X_train, X_test, y_train, y_test, feature_names = preprocess_dataframe(
        df, target_column
    )
    
    # --------------------------------------------------
    # Choose and train the model based on model_type
    # --------------------------------------------------
    
    if model_type == "linear_regression":
        # LinearRegression: predicts continuous numbers (e.g., house price)
        # How it works: fits a straight line y = mx + b through the data
        model = LinearRegression()
        model.fit(X_train, y_train)         # "fit" = train the model
        y_pred = model.predict(X_test)       # "predict" = run on test data
        
        # Metrics for regression:
        # R² score: 1.0 = perfect, 0 = as good as guessing the mean, <0 = bad
        # RMSE: average prediction error in the same unit as target
        metrics = {
            "r2_score": round(float(r2_score(y_test, y_pred)), 4),
            "rmse": round(float(np.sqrt(mean_squared_error(y_test, y_pred))), 4),
            "mse": round(float(mean_squared_error(y_test, y_pred)), 4),
        }
        
        # Chart data: actual vs predicted values (scatter plot)
        # We take max 100 points so the chart isn't too crowded
        chart_data = _build_regression_chart(y_test, y_pred)
        
        # Feature importance for linear regression = absolute value of coefficients
        # Higher coefficient = that feature has more influence on prediction
        importances = np.abs(model.coef_)
        
    elif model_type == "logistic_regression":
        # LogisticRegression: predicts categories (e.g., spam/not spam)
        # Despite the name, it's a classification model, not regression
        # max_iter=1000 gives it enough iterations to converge
        model = LogisticRegression(max_iter=1000, random_state=42)
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)
        
        # Metrics for classification:
        # Accuracy = what % of predictions were correct
        metrics = {
            "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
            "accuracy_pct": round(float(accuracy_score(y_test, y_pred)) * 100, 2),
        }
        
        chart_data = _build_classification_chart(y_test, y_pred, model, X_test)
        importances = np.abs(model.coef_[0]) if model.coef_.ndim > 1 else np.abs(model.coef_)
        
    elif model_type == "random_forest":
        # RandomForest: ensemble of many decision trees
        # Each tree votes, and majority wins — very accurate for most datasets
        # Automatically detects if the problem is regression or classification
        
        # Check if target is numeric (regression) or categorical (classification)
        is_regression = pd.api.types.is_numeric_dtype(df[target_column]) and \
                       df[target_column].nunique() > 10
        
        if is_regression:
            model = RandomForestRegressor(n_estimators=100, random_state=42)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            metrics = {
                "r2_score": round(float(r2_score(y_test, y_pred)), 4),
                "rmse": round(float(np.sqrt(mean_squared_error(y_test, y_pred))), 4),
            }
            chart_data = _build_regression_chart(y_test, y_pred)
        else:
            model = RandomForestClassifier(n_estimators=100, random_state=42)
            model.fit(X_train, y_train)
            y_pred = model.predict(X_test)
            metrics = {
                "accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
                "accuracy_pct": round(float(accuracy_score(y_test, y_pred)) * 100, 2),
            }
            chart_data = _build_classification_chart(y_test, y_pred, model, X_test)
        
        # Random Forest gives real feature importances directly
        importances = model.feature_importances_
    
    # Build feature importance list for the bar chart
    feature_importance_data = _build_feature_importance(feature_names, importances)
    
    return {
        "metrics": metrics,
        "chart_data": chart_data,
        "feature_importance": feature_importance_data,
        "dataset_info": {
            "total_rows": len(df),
            "train_rows": len(X_train),
            "test_rows": len(X_test),
            "features_used": len(feature_names),
        }
    }


def _build_regression_chart(y_test, y_pred, max_points=80) -> dict:
    """
    Build data for an Actual vs Predicted scatter plot.
    Shows how close the model's predictions are to real values.
    """
    y_test_list = list(y_test) if not isinstance(y_test, list) else y_test
    y_pred_list = list(y_pred)
    
    # Limit to max_points for chart readability
    n = min(max_points, len(y_test_list))
    
    points = [
        {
            "actual": round(float(y_test_list[i]), 4),
            "predicted": round(float(y_pred_list[i]), 4)
        }
        for i in range(n)
    ]
    
    return {
        "type": "scatter",
        "points": points,
        "x_label": "Actual",
        "y_label": "Predicted"
    }


def _build_classification_chart(y_test, y_pred, model, X_test) -> dict:
    """
    Build data for a bar chart comparing actual vs predicted class counts.
    Gives a visual sense of how well the model classified each class.
    """
    # Get all unique class labels
    classes = list(np.unique(y_test))
    
    # Count actual occurrences of each class
    actual_counts = [int(np.sum(np.array(y_test) == c)) for c in classes]
    # Count predicted occurrences of each class
    predicted_counts = [int(np.sum(np.array(y_pred) == c)) for c in classes]
    
    return {
        "type": "bar",
        "labels": [str(c) for c in classes],
        "actual": actual_counts,
        "predicted": predicted_counts,
        "x_label": "Class",
        "y_label": "Count"
    }


def _build_feature_importance(feature_names: list, importances) -> list:
    """
    Sort features by importance and return top 10 for a bar chart.
    """
    # Pair each feature name with its importance score
    paired = list(zip(feature_names, importances.tolist()))
    
    # Sort by importance descending (most important first)
    paired.sort(key=lambda x: x[1], reverse=True)
    
    # Return top 10 features (or fewer if dataset has fewer columns)
    top = paired[:10]
    
    return [
        {"feature": name, "importance": round(float(score), 4)}
        for name, score in top
    ]
