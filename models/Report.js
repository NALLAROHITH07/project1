import mongoose from 'mongoose';

const HourRow = new mongoose.Schema({
  startTime: String,
  endTime: String,
  note: String
});

const ReportSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  day: { type: String },
  rows: [HourRow],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Report || mongoose.model('Report', ReportSchema);
