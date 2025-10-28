import mongoose, { Schema, Document } from "mongoose";
import { IOBDCodeLog } from "./OBDCodeLog.js";

export interface IDiagnosticSession extends Document {
  vehicleId: string;
  timestamp: Date;
  pidSnapshot: Record<string, number>;
  dtcs: IOBDCodeLog[];
  summary: string;
}

const diagnosticSessionSchema = new Schema<IDiagnosticSession>({
  vehicleId: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  pidSnapshot: { type: Object },
  dtcs: [{ type: Object }],
  summary: { type: String }
});

export default mongoose.model<IDiagnosticSession>("DiagnosticSession", diagnosticSessionSchema);
