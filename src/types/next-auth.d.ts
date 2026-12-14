import { Role } from "@prisma/client";
import "next-auth";

declare module "next-auth" {
  interface User {
    accessVersion: number;
    role: Role;
  }
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      role: Role;
    };
  }
}
