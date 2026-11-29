const mongoose = require("mongoose");

const DecisionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  problem: String,
  decision_type: String,
  risk: Number,
  stress: Number,
  importance: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  timePressure: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  context: {
    optionA: String,
    optionB: String,
    deadlineA: String,
    deadlineB: String,
    readinessA: String,
    readinessB: String,
    hoursPerDay: Number,
    constraints: String
  },
  actionPlan: [String],
  tradeoffs: [String],
  assumptions: [String],
  followUpQuestions: [String],
  reconsiderWhen: String,
  modelSource: String,
  adviceSource: String,
  availability: String,
  modelSignals: { stress: Number, risk: Number, trust: Number },
  recommendation: String,
  explanation: String,
  factors: [
    {
      name: String,
      value: Number
    }
  ],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Decision", DecisionSchema);

