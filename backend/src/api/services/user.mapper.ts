import type { User as PrismaUser } from "@prisma/client";
import type { User } from "../../types/auth.types";

export function toUserDto(record: PrismaUser): User {
  return {
    id: record.id,
    email: record.email,
    name: record.name,
    role: record.role,
    avatar: record.avatar ?? undefined,
    phone: record.phone ?? undefined,
    location: record.location ?? undefined,
    preferredLanguage: record.preferredLanguage,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}
