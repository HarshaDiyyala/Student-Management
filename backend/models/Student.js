import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    course: { type: String, required: true, trim: true, maxlength: 80 },
    year: { type: Number, required: true, min: 1, max: 6 }
  },
  { timestamps: true }
);

export default mongoose.model("Student", studentSchema);
