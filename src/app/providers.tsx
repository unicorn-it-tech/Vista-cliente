"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { PropsWithChildren } from "react";
import { Toaster } from "react-hot-toast";
import { CommercialProvider } from "@/context/CommercialContext";

export default function Providers({ children }: PropsWithChildren) {
  return (
    <SessionProvider>
      <ThemeProvider
        attribute="class"
        enableSystem={false}
        defaultTheme="light"
      >
        <Toaster />
        <CommercialProvider>
          {children}
        </CommercialProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
