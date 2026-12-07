import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type RiskLevel = 'low' | 'moderate' | 'high';

export interface RiskSignal {
  name: string;
  weight: number;
  value: string;
  reason: string;
}

export interface RiskAssessmentDocument extends Document {
  userId: Types.ObjectId;
  score: number;
  level: RiskLevel;
  signals: RiskSignal[];
  explanation: string;
  recommendedActions: string[];
  uncertainty: string;
  source: 'rules' | 'ml';
  createdAt: Date;
  updatedAt: Date;
}

const riskSignalSchema = new Schema<RiskSignal>(
  {
    name: { type: String, required: true, trim: true },
    weight: { type: Number, required: true },
    value: { type: String, required: true },
    reason: { type: String, required: true },
  },
  { _id: false },
);

const riskAssessmentSchema = new Schema<RiskAssessmentDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    level: { type: String, enum: ['low', 'moderate', 'high'], required: true },
    signals: { type: [riskSignalSchema], default: [] },
    explanation: { type: String, required: true, maxlength: 1000 },
    recommendedActions: { type: [String], default: [] },
    uncertainty: { type: String, required: true, maxlength: 300 },
    source: { type: String, enum: ['rules', 'ml'], default: 'rules' },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

riskAssessmentSchema.index({ userId: 1, createdAt: -1 });

export const RiskAssessmentModel = mongoose.model<RiskAssessmentDocument>(
  'RiskAssessment',
  riskAssessmentSchema,
);
