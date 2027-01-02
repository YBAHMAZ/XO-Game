"use client";

import { createContext, useState } from "react";
import type { ReactNode, Dispatch, SetStateAction } from "react";
import type { Room, Player, GameState } from "@/lib/types";
import { useSocket } from "@/hooks/useSocket";

interface GameContextType {
    currentRoom: Room | null;
    setCurrentRoom: Dispatch<SetStateAction<Room | null>>;
    currentPlayer: Player | undefined;
    opponent: Player | undefined;
    game: GameState | null;
}

export const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
    const { socket, isConnected } = useSocket();

    const [currentRoom, setCurrentRoom] = useState<Room | null>(null);

    const currentPlayer = isConnected
        ? currentRoom?.players.find(
            (player) => player.socketId === socket.id
        )
        : undefined;

    const opponent = currentPlayer
        ? currentRoom?.players.find(
            (player) => player.socketId !== currentPlayer.socketId
        )
        : undefined;

    const game = currentRoom?.game ?? null;

    return (
        <GameContext.Provider
            value={{
                currentRoom,
                setCurrentRoom,
                currentPlayer,
                opponent,
                game
            }}
        >
            {children}
        </GameContext.Provider>
    );
}