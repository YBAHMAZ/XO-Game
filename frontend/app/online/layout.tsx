import { SocketProvider } from "@/providers/SocketProvider";
import { GameProvider } from "@/providers/GameProvider";
import type { ReactNode } from "react";

export default function OnlineLayout({ children }: { children: ReactNode }) {
    return (
        <SocketProvider>
            <GameProvider>
                {children}
            </GameProvider>
        </SocketProvider>
    );
}