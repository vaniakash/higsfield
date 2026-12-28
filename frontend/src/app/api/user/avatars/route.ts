/**
 * /api/user/avatars — CRUD for user-created avatars (synced to MongoDB)
 *
 * GET  /api/user/avatars          → list all avatars for the logged-in user
 * POST /api/user/avatars          → upsert avatar by clientId
 * DELETE /api/user/avatars?id=... → delete by clientId
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { GalleryImage } from "@/models/GalleryImage";
import { UserAvatar } from "@/models/UserAvatar";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const avatars = await UserAvatar.find({ userEmail: session.user.email })
    .sort({ createdAt: 1 })
    .lean();

  return NextResponse.json({ avatars });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { clientId, name, username, baseImage } = body;

  if (![clientId, name, username, baseImage].every(value => typeof value === "string" && value.trim())) {
    return NextResponse.json({ error: "clientId, name, and baseImage are required" }, { status: 400 });
  }

  await connectDB();

  // Upsert: update if exists (same clientId + user), create if not
  const avatar = await UserAvatar.findOneAndUpdate(
    { userEmail: session.user.email, clientId },
    [{ $set: {
      name: { $literal: name }, username: { $literal: username }, baseImage: { $literal: baseImage },
      approvedViews: { $cond: [{ $eq: ["$baseImage", { $literal: baseImage }] }, { $ifNull: ["$approvedViews", []] }, []] },
    } }],
    { upsert: true, new: true, updatePipeline: true }
  );

  return NextResponse.json({ avatar });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const clientId = searchParams.get("id");
  if (!clientId) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  await connectDB();
  await UserAvatar.deleteOne({ userEmail: session.user.email, clientId });

  return NextResponse.json({ success: true });
}

export async function PATCH(req: NextRequest) {
  const email = (await auth())?.user?.email;
  if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { clientId, url, approve } = await req.json();
  if (typeof clientId !== "string" || typeof url !== "string" || typeof approve !== "boolean") {
    return NextResponse.json({ error: "Invalid reference" }, { status: 400 });
  }
  await connectDB();
  if (approve && !await GalleryImage.exists({ userEmail: email, avatarId: clientId, cloudinaryUrl: url })) {
    return NextResponse.json({ error: "Select a photo generated with this avatar." }, { status: 400 });
  }
  const avatar = await UserAvatar.findOneAndUpdate(
    { userEmail: email, clientId, ...(approve ? { "approvedViews.1": { $exists: false } } : {}) },
    approve ? { $addToSet: { approvedViews: url } } : { $pull: { approvedViews: url } },
    { new: true }
  );
  if (!avatar) return NextResponse.json({ error: "Check the avatar and remove an extra view before adding another." }, { status: 409 });
  return NextResponse.json({ approvedViews: avatar.approvedViews });
}
