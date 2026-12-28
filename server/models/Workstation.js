import mongoose from "mongoose";

const workstationSchema = new mongoose.Schema(
  {
    building: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ""
    },
    floor: {
      type: String,
      trim: true,
      maxlength: 50,
      default: ""
    },
    deskNumber: {
      type: String,
      trim: true,
      maxlength: 50,
      default: ""
    },
    systemId: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ""
    },
    additionalDetails: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ""
    }
  },
  {
    _id: false
  }
);

export default workstationSchema;