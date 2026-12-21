import type { Metadata } from "next";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = { title: "Log in", description: "Log in to your Go Go Gorgeous account." };
export default function LoginPage() { return <AuthForm mode="login" />; }
