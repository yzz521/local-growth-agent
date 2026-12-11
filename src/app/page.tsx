import { redirect } from "next/navigation";
import { getCurrentSession } from "@/modules/auth/guard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getCurrentSession();
  if (session) {
    redirect("/dashboard");
  }
  redirect("/login");
}
