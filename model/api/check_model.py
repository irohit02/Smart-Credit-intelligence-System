import joblib
import os

model_path = r'c:\Users\Rohit\Documents\PathSync\model\models\best_gb_model.joblib'
if os.path.exists(model_path):
    model = joblib.load(model_path)
    print(f"Model type: {type(model)}")
    if hasattr(model, 'steps'):
        print("Model is a Pipeline")
        for name, step in model.steps:
            print(f"Step: {name}, Type: {type(step)}")
    else:
        print("Model is NOT a Pipeline")
else:
    print("Model file not found")
