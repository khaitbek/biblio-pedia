import z from "zod";
import { USER_ROLES } from "@/core/domain/entities/user";

export const formSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.email("Invalid email address").nullable(),
    role: z.enum(USER_ROLES).array().min(1, "At least one role is required"),
    bio: z.string(),
    industry: z.string(),
    image: z.instanceof(File).optional(),
  })
  .superRefine((data, ctx) => {
    const needsProfile =
      data.role.includes("AUTHOR") || data.role.includes("INFLUENCER");
    if (needsProfile && data.industry.trim().length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Industry is required for Authors and Influencers",
        path: ["industry"],
      });
    }
  });

export type FormFields = z.infer<typeof formSchema>;
