export const roles = ["superAdmin", "admin", "teacher", "student"] as const;
export type Role = (typeof roles)[number];
