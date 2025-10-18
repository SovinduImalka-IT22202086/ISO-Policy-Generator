from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from train_model import PolicyRecommendationModel
from training_data import generate_training_data

app = Flask(__name__)
CORS(app)

# Load model at startup
model = PolicyRecommendationModel()
model.load('models/')

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy'})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        # Validate input
        required_fields = ['industry', 'size', 'data_types', 'mfa', 'encryption']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing field: {field}'}), 400
        
        # Get predictions
        recommendations = model.predict(data)
        
        return jsonify({
            'recommendations': recommendations,
            'count': len(recommendations)
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/retrain', methods=['POST'])
def retrain():
    """Retrain model with new data"""
    try:
        # In production, load data from database
        df = generate_training_data(num_samples=2000)
        
        model_instance = PolicyRecommendationModel()
        scores = model_instance.train(df)
        model_instance.save('models/')
        
        # Reload the global model
        global model
        model = model_instance
        
        return jsonify({
            'message': 'Model retrained successfully',
            'scores': scores
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=True)
