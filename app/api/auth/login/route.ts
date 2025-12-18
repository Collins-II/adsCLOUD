import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import User from "@/lib/database/models/User";
import { connectToDatabase } from "@/lib/database";

export async function POST(req: Request) {
  await connectToDatabase();

  const { email, password } = await req.json();

  const user = await User.findOne({ email });
  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  // TODO: create session / JWT here

  // Role-aware redirect
  const redirect =
    user.role === "publisher"
      ? "/publisher"
      : "/advertiser";

  return NextResponse.json({ ok: true, redirect });
}
