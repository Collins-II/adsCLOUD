import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import User from "@/lib/database/models/User";
import { connectToDatabase } from "@/lib/database";

const schema = z.object({
  name: z.string(),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["publisher", "advertiser"]),
});

export async function POST(req: Request) {
  await connectToDatabase();

  const body = await req.json();
  const data = schema.parse(body);

  const exists = await User.findOne({ email: data.email });
  if (exists) {
    return NextResponse.json(
      { error: "Email already registered" },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash,
    role: data.role,
    status: "pending",
    onboardingProgress: 0,
  });

  // TODO: send email verification here

  const redirect =
    user.role === "publisher"
      ? "/onboarding/publisher"
      : "/onboarding/advertiser";

  return NextResponse.json({ ok: true, redirect });
}
