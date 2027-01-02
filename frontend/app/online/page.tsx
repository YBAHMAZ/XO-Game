"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSocket } from "@/hooks/useSocket";
import { Room } from "@/lib/types";
import { Home, Wifi, WifiOff, Plus, UsersRound, RefreshCw, DoorOpen, LoaderCircle } from "lucide-react";
import { useGame } from "@/hooks/useGame";

type CreateRoomResponse = {
	success: boolean;
	room: Room;
};

type RoomResponse = {
	success: boolean;
	room: Room;
};


export default function OnlinePage() {
	const { currentRoom, setCurrentRoom } = useGame();
	const { socket, isConnected } = useSocket();

	const [username, setUsername] = useState("");
	const [roomName, setRoomName] = useState("");

	const [isCreating, setIsCreating] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const [rooms, setRooms] = useState<Room[]>([]);
	const [isLoadingRooms, setIsLoadingRooms] = useState(true);
	const [roomsError, setRoomsError] = useState<string | null>(null);
	const [joiningRoomId, setJoiningRoomId] = useState<string | null>(null);


	useEffect(() => {
		function onException(data: { message?: unknown }) {
			setError(
				typeof data.message === "string"
					? data.message
					: "An unexpected error occurred"
			);
		}

		socket.on("exception", onException);

		return () => {
			socket.off("exception", onException);
		};
	}, [socket]);



	function handleCreateRoom() {
		if (!isConnected || !socket.connected || isCreating || joiningRoomId !== null)
			return;

		const name = roomName.trim();
		const playerName = username.trim();

		if (playerName.length < 3 || name.length < 3) {
			setError("Username and room name must contain at least 3 characters");
			return;
		}

		setError(null);
		setIsCreating(true);

		socket.timeout(5000).emit(
			"create-room",
			{
				name,
				username: playerName,
			},
			(err: Error | null, response?: CreateRoomResponse) => {
				setIsCreating(false);

				if (err) {
					setError((previous) => previous ?? "Server response timed out");
					return;
				}

				if (!response?.success) {
					setError("Failed to create room");
					return;
				}

				setCurrentRoom(response.room);

				console.log("Room created:", response.room);
			}
		);
	}

	const fetchRooms = useCallback(async () => {
		setIsLoadingRooms(true);
		setRoomsError(null);

		try {
			const response = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/rooms/available`,
				{
					cache: "no-store"
				}
			);

			if (!response.ok)
				throw new Error("Failed to load rooms");

			const data: Room[] = await response.json();

			setRooms(data);
		} catch (error) {
			setRoomsError(
				error instanceof Error
					? error.message
					: "An unexpected error occurred"
			);
		} finally {
			setIsLoadingRooms(false);
		}
	}, []);

	useEffect(() => {
		fetchRooms();
	}, [fetchRooms]);

	function handleJoinRoom(roomId: string) {
		if (!isConnected || !socket.connected || joiningRoomId !== null || isCreating)
			return;

		const playerName = username.trim();

		if (playerName.length < 3 || playerName.length > 20) {
			setError("Username must contain between 3 and 20 characters");
			return;
		}

		setError(null);
		setJoiningRoomId(roomId);

		socket.timeout(5000).emit(
			"join-room",
			{
				roomId,
				username: playerName,
			},
			(err: Error | null, response?: RoomResponse) => {
				setJoiningRoomId(null);

				if (err) {
					setError((previous) => previous ?? "Server response timed out");
					return;
				}

				if (!response?.success) {
					setError("Failed to join room");
					return;
				}

				setCurrentRoom(response.room);
				console.log("Room joined:", response.room);

				fetchRooms();
			}
		);
	}

	return (
		<main className="min-h-dvh w-full px-4 py-6">
			<section className="max-w-2xl mx-auto flex flex-col gap-8">

				{/* Navigation */}
				<div className="flex items-center justify-between">
					<Link
						href="/"
						className="flex items-center gap-2 hover:scale-95 transition-all duration-200"
					>
						<Home size={20} />
						Home
					</Link>

					<div className={`flex items-center gap-2 text-sm ${isConnected ? "text-green-500" : "text-red-500"
						}`}>
						{isConnected ? <Wifi size={18} /> : <WifiOff size={18} />}
						{isConnected ? "Connected" : "Disconnected"}
					</div>
				</div>

				{/* Header */}
				<div className="flex flex-col items-center gap-3 text-center py-4">
					<h1 className="text-4xl md:text-5xl font-bold">Online Lobby</h1>
					<p className="text-foreground/70 text-sm md:text-base">Create a room or join your friends to start playing.</p>
				</div>

				{/* Username */}
				<div className="flex flex-col gap-2">
					<label htmlFor="username" className="font-bold">Username</label>
					<input
						type="text"
						name="username"
						id="username"
						value={username}
						onChange={(e) => setUsername(e.target.value)}
						placeholder="Enter your username"
						minLength={3}
						maxLength={20}
						className="w-full bg-foreground/5 border border-foreground/20 focus:border-foreground/60 rounded-xl py-3 px-4 outline-none transition-colors"
					/>
				</div>

				{/* Create Room */}
				<div className="flex flex-col gap-4 border border-foreground/15 bg-foreground/5 rounded-xl p-5">
					<h2 className="text-xl font-bold flex items-center gap-2">
						<Plus size={22} />
						Create Room
					</h2>

					<input
						type="text"
						name="roomName"
						value={roomName}
						onChange={(e) => setRoomName(e.target.value)}
						placeholder="Enter room name"
						aria-label="Room name"
						minLength={3}
						maxLength={30}
						className="w-full border border-foreground/20 focus:border-foreground/60 rounded-lg py-3 px-4 outline-none transition-colors"
					/>

					<button
						type="button"
						onClick={handleCreateRoom}
						disabled={
							!isConnected ||
							isCreating ||
							currentRoom !== null ||
							joiningRoomId !== null ||
							username.trim().length < 3 ||
							roomName.trim().length < 3
						}
						className="w-full bg-button text-background border-b-4 border-button-border rounded-lg py-3 font-bold cursor-pointer transition-all hover:enabled:scale-[0.98] hover:enabled:bg-button-hover disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
					>
						{isCreating ? (
							<>
								<LoaderCircle size={20} className="animate-spin" />
								Creating...
							</>
						) : (
							"Create Room"
						)}
					</button>
					{error && (
						<p role="alert" className="text-red-400 text-sm text-center">
							{error}
						</p>
					)}
				</div>

				{/* Available Rooms */}
				<div className="flex flex-col gap-4">
					<div className="flex items-center justify-between">
						<h2 className="text-xl font-bold">Available Rooms</h2>
						<button
							type="button"
							onClick={fetchRooms}
							disabled={isLoadingRooms}
							title="Refresh rooms"
							aria-label="Refresh rooms"
							className="p-2 rounded-lg hover:bg-foreground/10 cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
						>
							<RefreshCw
								size={20}
								className={isLoadingRooms ? "animate-spin" : ""}
							/>
						</button>
					</div>

					{isLoadingRooms ? (
						<div className="flex flex-col items-center gap-3 py-12">
							<LoaderCircle size={32} className="animate-spin" />
							<p className="text-foreground/60">Loading rooms...</p>
						</div>
					) : roomsError ? (
						<div className="flex flex-col items-center gap-3 border border-red-400/30 rounded-xl py-8 px-4">
							<p role="alert" className="text-red-400">{roomsError}</p>
							<button
								onClick={fetchRooms}
								className="bg-button text-background rounded-lg px-5 py-2 font-bold cursor-pointer"
							>
								Try again
							</button>
						</div>
					) : rooms.length === 0 ? (
						<div className="flex flex-col items-center gap-3 border border-dashed border-foreground/20 rounded-xl py-12 px-4 text-center">
							<DoorOpen size={42} className="text-foreground/40" />
							<h3 className="font-bold text-lg">No rooms available</h3>
							<p className="text-sm text-foreground/60">Create a room and invite your friends to play.</p>
						</div>
					) : (
						rooms.map((room) => (
							<div
								key={room.id}
								className="flex items-center justify-between gap-3 border border-foreground/15 bg-foreground/5 rounded-xl p-4"
							>
								<div className="flex flex-col gap-1 min-w-0">
									<h3 className="font-bold text-lg truncate">{room.name}</h3>
									<p className="text-sm text-foreground/60">Host: {room.players[0]?.username}</p>
									<span className="flex items-center gap-2 text-sm text-foreground/70">
										<UsersRound size={16} />
										{room.players.length}/2 Players
									</span>
								</div>

								<button
									type="button"
									onClick={() => handleJoinRoom(room.id)}
									disabled={
										!isConnected ||
										isCreating ||
										currentRoom !== null ||
										joiningRoomId !== null ||
										username.trim().length < 3
									}
									className="bg-button text-background border-b-4 border-button-border rounded-lg px-5 py-2 font-bold cursor-pointer transition-all hover:enabled:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
								>
									{joiningRoomId === room.id ? (
										<>
											<LoaderCircle size={18} className="animate-spin" />
											Joining...
										</>
									) : (
										"Join"
									)}
								</button>
							</div>
						))
					)}
				</div>

			</section>
		</main>
	);
}