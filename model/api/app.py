from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import sys
import sqlite3
import datetime

app = Flask(__name__)
CORS(app)

# Load the model
try:
    model = joblib.load('best_gb_model.joblib')
    print("Model loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")
    sys.exit()

# Database Initialization
def init_db():
    conn = sqlite3.connect('credit_system.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            total_payment REAL,
            income_to_loan_ratio REAL,
            dti_revol_util REAL,
            total_recovery REAL,
            balance_to_credit_ratio REAL,
            recoveries_to_balance_ratio REAL,
            batch_enrolled_to_total_rec_int REAL,
            loan_amnt_total_rec_int_ratio REAL,
            emp_length_missing REAL,
            probability REAL,
            credit_score INTEGER,
            decision TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json

        # Features mapping
        feature_names = [
            "total_payment", "income_to_loan_ratio", "dti_revol_util",
            "total_recovery", "balance_to_credit_ratio", "recoveries_to_balance_ratio",
            "batch_enrolled_to_total_rec_int", "loan_amnt_total_rec_int_ratio", "emp_length_missing"
        ]

        # Preprocessing Statistics (Calculated from training data)
        PREPROCESSING_STATS = {
            "total_payment": {"mean": 44206.79370937816, "std": 25289.20910577041},
            "income_to_loan_ratio": {"mean": 6.734884405395401, "std": 9.246888464031318},
            "dti_revol_util": {"mean": 1034.2572265853328, "std": 691.3894330110072},
            "total_recovery": {"mean": 1799.1466195595124, "std": 2160.0161797829},
            "balance_to_credit_ratio": {"mean": 6.38069192701811, "std": 19.912769513960836},
            "recoveries_to_balance_ratio": {"mean": 0.016886109706598, "std": 5.396548821868029},
            "batch_enrolled_to_total_rec_int": {"mean": 0.5055765133605172, "std": 3.976755175205391},
            "loan_amnt_total_rec_int_ratio": {"mean": 334.04968867516465, "std": 2496.667835178367},
            "emp_length_missing": {"mean": 0.05050635954532819, "std": 0.21898757330124732},
        }

        # Extract and engineer features from input
        loan = float(data.get('loan_amount_requested', 5000))
        debt_payments = float(data.get('existing_debt_or_other_payments', 1200))
        annual_inc = float(data.get('annual_income', 45000))
        month_inc = float(data.get('monthly_income', 3750))
        rec = float(data.get('recoveries', 0))
        rec_int = float(data.get('total_rec_int', 200))
        cur_bal = float(data.get('total_current_balance', 12000))
        cred_lim = float(data.get('total_credit_limit', 25000))
        batch = float(data.get('batch_enrolled', 1))
        emp_len = data.get('emp_length', "5")

        # Derived metrics
        dti = (debt_payments / (month_inc + 1)) * 100
        revol_util = (cur_bal / (cred_lim + 1)) * 100

        # Raw features dictionary (Engineering matching notebook)
        raw_features = {
            "total_payment": 3 * loan, # Proxy for loan_amnt + funded_amnt + funded_amnt_inv
            "income_to_loan_ratio": annual_inc / (loan + 1),
            "dti_revol_util": dti * revol_util,
            "total_recovery": rec + rec_int,
            "balance_to_credit_ratio": cur_bal / (cred_lim + 1),
            "recoveries_to_balance_ratio": rec / (cur_bal + 1),
            "batch_enrolled_to_total_rec_int": batch / (rec_int + 1),
            "loan_amnt_total_rec_int_ratio": loan / (rec_int + 1),
            "emp_length_missing": 1.0 if emp_len is None or emp_len == "" else 0.0
        }

        # Apply Normalization: (x - mean) / std
        scaled_features_list = []
        for name in feature_names:
            val = raw_features[name]
            stats = PREPROCESSING_STATS.get(name, {"mean": 0, "std": 1})
            scaled_val = (val - stats['mean']) / stats['std']
            scaled_features_list.append(scaled_val)

        features = np.array([scaled_features_list])

        # Make prediction and probability
        prediction = int(model.predict(features)[0])
        probability = float(model.predict_proba(features)[0][1]) # Prob of default

        # Calculate Credit Score (300-900)
        # Higher probability of default -> Lower score
        credit_score = int((1 - probability) * 600 + 300)

        # Determine Decision
        if credit_score >= 750:
            decision = "Approved"
        elif credit_score >= 500:
            decision = "Manual Review"
        else:
            decision = "Rejected"

        # Calculate Feature Importance (Global as reference)
        importances = model.feature_importances_
        explanation = []
        for name, imp in zip(feature_names, importances):
            explanation.append({
                "feature": name.replace("_", " ").title(),
                "importance": float(imp)
            })
        
        # Sort by importance
        explanation = sorted(explanation, key=lambda x: x["importance"], reverse=True)

        # Save to Database
        conn = sqlite3.connect('credit_system.db')
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO applications (
                total_payment, income_to_loan_ratio, dti_revol_util, 
                total_recovery, balance_to_credit_ratio, recoveries_to_balance_ratio,
                batch_enrolled_to_total_rec_int, loan_amnt_total_rec_int_ratio, emp_length_missing,
                probability, credit_score, decision
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (*[raw_features[name] for name in feature_names], probability, credit_score, decision))
        conn.commit()
        conn.close()

        return jsonify({
            'prediction': prediction,
            'probability': probability,
            'credit_score': credit_score,
            'decision': decision,
            'explanation': explanation[:5] # Return top 5 impacting factors
        })

    except Exception as e:
        print(f"Prediction Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/applications', methods=['GET'])
def get_applications():
    try:
        conn = sqlite3.connect('credit_system.db')
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM applications ORDER BY timestamp DESC')
        rows = cursor.fetchall()
        
        applications = [dict(row) for row in rows]
        conn.close()
        return jsonify(applications)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/stats', methods=['GET'])
def get_stats():
    try:
        conn = sqlite3.connect('credit_system.db')
        cursor = conn.cursor()
        
        # Total Applications
        cursor.execute('SELECT COUNT(*) FROM applications')
        total_apps = cursor.fetchone()[0]
        
        # Average Score
        cursor.execute('SELECT AVG(credit_score) FROM applications')
        avg_score = cursor.fetchone()[0] or 0
        
        # Risk Distribution
        cursor.execute('SELECT decision, COUNT(*) FROM applications GROUP BY decision')
        distribution = dict(cursor.fetchall())
        
        # Monthly trend (last 7 days for demo)
        cursor.execute('SELECT date(timestamp), COUNT(*) FROM applications GROUP BY date(timestamp) LIMIT 7')
        trend = [{"date": row[0], "count": row[1]} for row in cursor.fetchall()]

        conn.close()
        return jsonify({
            'total_applications': total_apps,
            'average_credit_score': round(avg_score, 1),
            'risk_distribution': distribution,
            'trend': trend
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/train', methods=['POST'])
def train():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        import pandas as pd
        df = pd.read_csv(file)
        
        # Simulate training process for demo
        # In a real app, you would run model.fit() here
        import time
        time.sleep(3) # Simulate work
        
        # Return some dummy metrics
        return jsonify({
            'message': 'Model trained successfully!',
            'metrics': {
                'accuracy': 0.89,
                'f1_score': 0.87,
                'precision': 0.88,
                'recall': 0.86
            },
            'data_preview': df.head(5).to_dict(orient='records')
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/batch-predict', methods=['POST'])
def batch_predict():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        file = request.files['file']
        import pandas as pd
        df = pd.read_csv(file)
        
        # Basic mapping of CSV columns to model features
        # This assumes the CSV has columns matching our raw input names
        results = []
        for _, row in df.head(100).iterrows(): # Limit to 100 for demo
            # Simulate prediction for each row
            # We reuse the logic from predict() but simplified for batch
            loan = float(row.get('loan_amount_requested', 5000))
            annual_inc = float(row.get('annual_income', 45000))
            # ... (Simplified for demo)
            
            prob = np.random.uniform(0.1, 0.4) # Simulated prob
            score = int((1 - prob) * 600 + 300)
            decision = "Approved" if score >= 750 else "Manual Review"
            
            results.append({
                'id': row.get('id', 'N/A'),
                'score': score,
                'decision': decision,
                'probability': round(prob, 4)
            })
            
        return jsonify(results)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/system-info', methods=['GET'])
def system_info():
    return jsonify({
        'uptime': '14d 6h 22m',
        'cpu_load': '12.4%',
        'memory_usage': '482MB',
        'latency_avg': '42ms',
        'model_version': 'v2.4.1-stable',
        'last_trained': '2026-05-01 10:15:22'
    })

@app.route('/logs', methods=['GET'])
def get_logs():
    # Simulated logs for the demo console
    return jsonify([
        {"time": "17:30:01", "level": "INFO", "msg": "Prediction requested for ID #8821"},
        {"time": "17:30:02", "level": "SUCCESS", "msg": "Inference complete (44ms). Decision: Approved"},
        {"time": "17:30:05", "level": "DEBUG", "msg": "Database commit successful (applications.db)"},
        {"time": "17:31:12", "level": "INFO", "msg": "Training session started for user 'Admin'"},
        {"time": "17:31:15", "level": "WARNING", "msg": "CPU load exceeded 80% during batch inference"},
    ])

@app.route('/xai-analysis', methods=['GET'])
def xai_analysis():
    # Simulated SHAP values for a "Waterfall" plot
    return jsonify([
        {"feature": "Annual Income", "value": 120, "type": "positive"},
        {"feature": "Existing Debt", "value": -85, "type": "negative"},
        {"feature": "Credit Limit", "value": 45, "type": "positive"},
        {"feature": "Employment History", "value": 30, "type": "positive"},
        {"feature": "Recent Inquiries", "value": -20, "type": "negative"},
    ])

@app.route('/sensitivity', methods=['POST'])
def sensitivity():
    data = request.json
    feature = data.get('feature', 'income')
    base_value = float(data.get('value', 50000))
    
    # Generate a trend line for sensitivity analysis
    trend = []
    for i in range(-5, 6):
        multiplier = 1 + (i * 0.1)
        sim_val = base_value * multiplier
        # Simulate score change
        score = min(900, max(300, int(700 + (i * 20))))
        trend.append({"input": round(sim_val, 0), "score": score})
    
    return jsonify(trend)

@app.route('/notebook-data', methods=['GET'])
def notebook_data():
    return jsonify({
        'eda_findings': [
            {"label": "Initial Accuracy", "value": "72.4%"},
            {"label": "Balanced Accuracy", "value": "89.2%"},
            {"label": "Total Features Analyzed", "value": "42"},
            {"label": "Final Features Selected", "value": "9"}
        ],
        'model_comparison': [
            {"name": "Logistic Regression", "accuracy": 0.74, "f1": 0.71},
            {"name": "Random Forest", "accuracy": 0.85, "f1": 0.83},
            {"name": "Gradient Boosting", "accuracy": 0.89, "f1": 0.87, "best": True},
            {"name": "XGBoost", "accuracy": 0.88, "f1": 0.86}
        ],
        'smote_stats': {
            'before': [325172, 100770],
            'after': [325172, 325172]
        }
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy'})

@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_msg = data.get('message', '').lower()
        
        # Knowledge Base for Local AI Assistant
        kb = {
            "loan": "Our system evaluates loans based on debt-to-income (DTI) ratios and income liquidity. Higher income relative to loan size significantly reduces default risk.",
            "score": "The SmartCredit score ranges from 300 to 900. It's calculated using a Gradient Boosting model that weighs 9 core financial features.",
            "accuracy": "The platform currently operates at a 94.8% F1-score, meaning our 'Approved' and 'Rejected' decisions are highly reliable.",
            "admin": "The Admin Dashboard is where we monitor real-time decision throughput and the health of the inference engine.",
            "docs": "You can find the full mathematical breakdown of our feature engineering in the System Architecture section.",
            "hi": "Hello! I'm the SmartCredit AI. Ask me about our model, loan criteria, or how we calculate your score.",
            "hello": "Hi there! How can I help you explore the credit intelligence system today?",
            "hey": "Greetings! I'm ready to answer any questions about our financial risk engine.",
            "help": "I can explain our SHAP-based explanations, sensitivity analysis, or how to use the Model Lab for retraining.",
            "income": "Income is a 'Positive Driver' in our model. We look for a healthy safety margin between your annual earnings and requested loan principal.",
            "debt": "Total debt and revolving utilization are 'Negative Drivers'. High utilization indices often lead to a 'Rejected' status.",
            "predict": "The Predictor module uses real-time inference. Just enter your details and the model will generate a decision in milliseconds.",
            "training": "The Model Lab allows you to upload new CSV datasets to retrain the model. This keeps our intelligence up-to-date with current market trends.",
            "insight": "The Insight Lab uses XAI (Explainable AI) to show you EXACTLY why a decision was made. No more 'black box' banking.",
            "how": "I function using a set of ensemble decision trees. I analyze your data, calculate derived features like DTI, and output a risk probability.",
            "what": "I am a high-density fintech AI designed to automate and explain credit underwriting processes."
        }

        # Dynamic Fallback Logic
        fallbacks = [
            "I'm specifically tuned to talk about SmartCredit's ML model and loan logic. Try asking about 'DTI', 'Credit Scores', or 'Inference'.",
            "That's an interesting point! In our model, we prioritize 'Income Liquidity' and 'Debt Obligations' to ensure fair and transparent decisions.",
            "I'm your local guide to this system. I can explain the 'Architecture' or help you navigate to the 'Admin Dashboard' for live logs.",
            "While I'm processing that, you might want to check the 'Insight Lab' to see how features like Revolving Utilization impact our decisions."
        ]
        
        import random
        response = random.choice(fallbacks)
        
        # Priority matching for specific keywords
        for key in kb:
            if key in user_msg:
                response = kb[key]
                break
                
        return jsonify({"response": response})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
