"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { type SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { refreshClientSession } from "@/lib/auth-client";
import { mutate } from "../api/mutation";

const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

type SignInSchema = z.infer<typeof signInSchema>;

export function SignInForm({
  redirectTo,
  onSuccess,
}: {
  /** Where to go once signed in. Without it the user stays on the page. */
  redirectTo?: string;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInSchema>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const submitHandler: SubmitHandler<SignInSchema> = async (data) => {
    const result = await mutate(data);

    if (!result.success) return toast.error(result.error?.message);

    toast.success("Signed in successfully");
    refreshClientSession();
    onSuccess?.();
    if (redirectTo) router.push(redirectTo as never);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(submitHandler)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        Sign in
      </Button>
    </form>
  );
}
