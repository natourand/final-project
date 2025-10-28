import mongoose, { Schema, Document } from "mongoose";

export interface IOBDCodeLog extends Document {
  code: string;
  description: string;
  severity: string;
  timeLogged: Date;
}

const obdCodeLogSchema = new Schema<IOBDCodeLog>({
  code: { type: String, required: true },
  description: { type: String, required: true },
  severity: { type: String, required: true },
  timeLogged: { type: Date, default: Date.now }
});

export default mongoose.model<IOBDCodeLog>("OBDCodeLog", obdCodeLogSchema);
