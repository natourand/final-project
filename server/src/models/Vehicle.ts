import mongoose, { Schema, Document } from "mongoose";

export interface IVehicle extends Document {
  userId?: string; // optional for now
  make: string;
  model: string;
  year: number;
  VIN: string;
}

const vehicleSchema = new Schema<IVehicle>({
  userId: { type: String },
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  VIN: { type: String, required: true, unique: true }
});

export default mongoose.model<IVehicle>("Vehicle", vehicleSchema);
