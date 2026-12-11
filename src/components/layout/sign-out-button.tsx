"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const [isPending, setIsPending] = useState(false);

  async function handleSignOut() {
    setIsPending(true);
    try {
      await signOut({ callbackUrl: "/login" });
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="w-full justify-start text-slate-600 hover:text-red-700 hover:bg-red-50"
      onClick={handleSignOut}
      disabled={isPending}
    >
      <LogOut className="h-4 w-4" />
      <span>{isPending ? "正在退出..." : "退出登录"}</span>
    </Button>
  );
}
