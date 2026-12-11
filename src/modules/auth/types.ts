import type { UserRole } from "@prisma/client";
import "next-auth";
import "next-auth/jwt";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

declare module "next-auth" {
  interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  }

  interface Session {
    user: SessionUser;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
  }
}
