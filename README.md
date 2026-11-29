Turning-Point

Turning-Point is an AI-based decision support system designed to help users reflect on important life decisions using behavioral analysis and machine learning. The system analyzes user inputs such as overthinking, risk tolerance, and stress factors to generate meaningful insights and recommendations.

Features

Survey-based decision analysis
Feature engineering using user behavior data
Machine learning models for stress, risk, and trust prediction
Explanation and recommendation generation
User interface prototype for interaction

Tech Stack

<<<<<<< HEAD
## Output
The system predicts stress level, risk level, and trust level, and generates insights and recommendations based on user inputs.

## Contextual recommendations

Local trained models predict stress, risk, and AI trust. Gemini uses these signals with the user's alternatives, deadlines, readiness, and available time to write contextual advice. If either service is unavailable, the interface identifies the rule-based fallback. Gemini's prose is not produced by the locally trained models. Behavioral indicators are not measured probabilities of a successful decision.

### Run locally

1. Install Node dependencies in `backend` and `frontend/turningpoint` using `npm install`.
2. Configure `backend/.env` using `.env.example` as a reference. Keep your MongoDB URI and JWT secret; add `GEMINI_API_KEY` privately. Optionally set `GEMINI_MODEL` to an available Gemini model supporting structured JSON output. Restart the backend after changing these values. Never put the key in frontend variables or commit `.env`.
3. Install `backend/ml-api/requirements.txt` in a Python environment. The saved models were trained with scikit-learn 1.6.1; use that version with Python 3.11 or 3.12 for reproducible inference. Newer versions require revalidation.
4. From the repository root: `python -m uvicorn main:app --app-dir backend/ml-api --host 127.0.0.1 --port 8000`.
5. In `backend`: `npm start` (port 5001). MongoDB must be reachable and your current IP allowed in Atlas. The frontend uses this port by default; set `VITE_API_URL` if using another address. The `/health` endpoint identifies the updated `contextual-v1` service and reports whether MongoDB and the Gemini key are configured.
6. In `frontend/turningpoint`: `npm run dev`. Open the printed local URL.

When Gemini is enabled, the question, context, and behavioral indicators are sent to Google. Account name, email, password, and token are excluded. Provider failures return explicit offline guidance.

### Verify

Run `npm test` in `backend` and `npm run build` in `frontend/turningpoint`.

Demo: compare college exams in 10 days with placements in 3 months, half the syllabus remaining, arrays complete, and 5 available hours daily. Then change the placement deadline to tomorrow and compare advice. Leave deadlines blank to check that missing facts are requested rather than invented.
=======
Python
Pandas
NumPy
Scikit-learn
React (for UI prototype)

Project Structure

data/ : raw and processed datasets
model/ : data preprocessing and machine learning models
frontend/turningpoint/ : UI prototype screens
backend/ : Backend and Database 

Output

The system predicts stress level, risk level, and trust level, and generates personalized insights and recommendations to help users make better decisions.
>>>>>>> 91b836804364dd68d3b930326c24baac0798d255
