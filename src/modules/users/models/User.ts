import { Schema, model, Document } from "mongoose";
import bcryptjs from "bcryptjs";
import { UserStatus, UserType } from "../../../utils/constants";

export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  type: UserType;
  status: UserStatus;
  isVerified: boolean;
  profileImage?: string;
  bio?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  cognitoSub?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Invalid email format",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
    },
    phone: {
      type: String,
      sparse: true,
    },
    type: {
      type: String,
      enum: Object.values(UserType),
      default: UserType.CUSTOMER,
    },
    status: {
      type: String,
      enum: Object.values(UserStatus),
      default: UserStatus.ACTIVE,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    profileImage: String,
    bio: String,
    address: String,
    city: String,
    state: String,
    pincode: String,
    cognitoSub: {
      type: String,
      sparse: true,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  try {
    const salt = await bcryptjs.genSalt(10);
    this.password = await bcryptjs.hash(this.password, salt);
    next();
  } catch (error) {
    next(error as Error);
  }
});

userSchema.methods.comparePassword = async function (
  password: string,
): Promise<boolean> {
  return bcryptjs.compare(password, this.password);
};

export const User = model<IUser>("User", userSchema);
