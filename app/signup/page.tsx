import type { Metadata } from "next";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = { title: "Sign up", description: "Create your Go Go Gorgeous account." };
export default function SignupPage() { return <AuthForm mode="signup" />; }
