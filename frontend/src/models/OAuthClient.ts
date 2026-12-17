import mongoose, { Schema, model } from "mongoose";

export interface IOAuthClient {
  _id?: mongoose.Types.ObjectId;
  clientId: string;
  clientSecretHash?: string;
  tokenEndpointAuthMethod: "none" | "client_secret_post" | "client_secret_basic";
  redirectUris: string[];
  clientName?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const OAuthClientSchema = new Schema<IOAuthClient>(
  {
    clientId: { type: String, required: true, unique: true, index: true },
    clientSecretHash: { type: String },
    tokenEndpointAuthMethod: {
      type: String,
      enum: ["none", "client_secret_post", "client_secret_basic"],
      default: "none",
    },
    redirectUris: { type: [String], required: true, default: [] },
    clientName: { type: String },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development" && mongoose.models.OAuthClient) {
  delete (mongoose.models as Record<string, unknown>).OAuthClient;
}

export const OAuthClient =
  (mongoose.models.OAuthClient as mongoose.Model<IOAuthClient>) ||
  model<IOAuthClient>("OAuthClient", OAuthClientSchema);
