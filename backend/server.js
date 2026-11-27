const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const Decision = require("./models/decisions");
const User = require("./models/users");
const authMiddleware = require("./middleware/authMiddleware");
const authController = require("./controllers/authController");
const { validateInput, generateRecommendation } = require("./utils/recommendationService");

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    version: 'contextual-v1',
    databaseConnected: Decision.db.readyState === 1,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
});

// Auth routes (public)
app.post("/auth/signup", authController.signup);
app.post("/auth/login", authController.login);
app.get("/auth/profile", authMiddleware, authController.getProfile);

// Recommendations combine local behavioral predictions with contextual advice.
app.post("/decision", authMiddleware, async (req, res) => {
  let input;
  try {
    input = validateInput(req.body);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  try {
    if (Decision.db.readyState !== 1) {
      return res.status(503).json({ error: 'The database is not connected. Please restore the MongoDB connection before requesting a recommendation.' });
    }
    const user = await User.findById(req.userId).select("profile");
    if (!user) return res.status(401).json({ error: "Please sign in again." });
    const result = await generateRecommendation(input, user.profile || {});
    const decision = new Decision({ userId: req.userId, ...input, ...result });
    await decision.save();
    res.json({ id: decision._id, ...result });
  } catch {
    console.error("Decision request could not be completed.");
    res.status(500).json({ error: "Could not save your recommendation. Check the database connection and try again." });
  }
});


// history
app.get("/history", authMiddleware, async (req, res) => {
  try {
    console.log("Fetching decision history for user:", req.userId);
    const decisions = await Decision.find({ userId: req.userId }).sort({ createdAt: -1 });
    console.log("Returning", decisions.length, "decisions");
    res.json(decisions);
  } catch (err) {
    console.error("Error in /history:", err);
    res.status(500).json({ error: "Server error" });
  }
});


const port = process.env.PORT || 5001;
app.listen(port, () => {
  console.log(`TurningPoint contextual-v1 running at http://localhost:${port}`);
});
