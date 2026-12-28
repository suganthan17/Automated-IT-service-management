import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import workstationSchema from "./Workstation.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      minlength: 8,
      select: false,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    avatar: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["employee", "technician", "admin"],
      default: "employee",
    },

    department: {
      type: String,
      default: "",
    },

    expertise: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    employeeId: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
    },

    workstation: {
      type: workstationSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (password) {
  if (!this.password) {
    return false;
  }

  return bcrypt.compare(password, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
