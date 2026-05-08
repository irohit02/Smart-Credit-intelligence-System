import pandas as pd
import numpy as np
import os

def calculate():
    train_path = r'c:\Users\Rohit\Documents\PathSync\model\dataset\train_indessa.csv'
    
    if not os.path.exists(train_path):
        print(f"Error: File not found at {train_path}")
        print("Please ensure the actual 144MB CSV file is placed here, not just the Git LFS pointer.")
        return

    print("Loading dataset (this may take a moment)...")
    try:
        # We only need the relevant columns to save memory
        cols_needed = [
            'total_payment', 'annual_inc', 'loan_amnt', 'dti', 'revol_util', 
            'total_recovery', 'tot_cur_bal', 'total_rev_hi_lim', 'batch_enrolled', 
            'total_rec_int', 'emp_length'
        ]
        train = pd.read_csv(train_path, usecols=cols_needed + ['loan_status'])
    except Exception as e:
        print(f"Error reading CSV: {e}")
        return

    print("Performing feature engineering...")
    # Replicating notebook logic exactly
    train['income_to_loan_ratio'] = train['annual_inc'] / (train['loan_amnt'] + 1)
    train['dti_revol_util'] = (train['dti'] * train['revol_util']) / 100.0 # From notebook
    train['balance_to_credit_ratio'] = train['tot_cur_bal'] / (train['total_rev_hi_lim'] + 1)
    train['recoveries_to_balance_ratio'] = train['total_recovery'] / (train['tot_cur_bal'] + 1)
    train['batch_enrolled_to_total_rec_int'] = train['batch_enrolled'] / (train['total_rec_int'] + 1)
    train['loan_amnt_total_rec_int_ratio'] = train['loan_amnt'] / (train['total_rec_int'] + 1)
    train['emp_length_missing'] = train['emp_length'].isnull().astype(int)

    final_columns = [
        'total_payment', 'income_to_loan_ratio', 'dti_revol_util',
        'total_recovery', 'balance_to_credit_ratio', 'recoveries_to_balance_ratio',
        'batch_enrolled_to_total_rec_int', 'loan_amnt_total_rec_int_ratio',
        'emp_length_missing'
    ]

    # Handle NaNs and Infs as per notebook (filling with mean)
    for col in final_columns:
        train[col] = train[col].replace([np.inf, -np.inf], np.nan)
        train[col].fillna(train[col].mean(), inplace=True)

    print("\n--- COPY THESE VALUES INTO app.py ---\n")
    stats = {}
    for col in final_columns:
        stats[col] = {
            'mean': float(train[col].mean()),
            'std': float(train[col].std())
        }
    
    import json
    print("PREPROCESSING_STATS = " + json.dumps(stats, indent=4))

if __name__ == "__main__":
    calculate()
