import { ThemeProvider } from "@/providers/theme-provider";
import { SessionSimulator } from "@/features/auth/components/session-simulator";

export default function LandingPage() {
  return (
    <ThemeProvider>
      <div className="flex min-h-screen items-center justify-center">
        <SessionSimulator />
      </div>
    </ThemeProvider>
  );
}
