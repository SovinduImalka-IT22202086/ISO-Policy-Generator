from train_model import PolicyRecommendationModel
from training_data import generate_training_data
import os

# Create directories
os.makedirs('models', exist_ok=True)
os.makedirs('data', exist_ok=True)

# Generate training data
print("Generating training data...")
df = generate_training_data(num_samples=2000)
df.to_csv('data/training_data.csv', index=False)
print(f"Generated {len(df)} training samples")

# Train model
print("\nTraining model...")
model = PolicyRecommendationModel()
scores = model.train(df)

# Save model
model.save('models/')
print("\nModel training complete!")