import { Gamepad2, UsersRound } from "lucide-react";
import Link from "next/link";

export default function Home() {
	return (
		<main className="min-h-dvh w-full flex flex-col justify-center items-center px-6 gap-12">

			<div className="flex flex-col items-center gap-4 text-center">
				<h1 className="text-5xl md:text-6xl font-bold">XO Game</h1>
				<p className="text-foreground/70 text-base md:text-lg">A classic game, endless fun. Challenge your friends online or play offline</p>
			</div>
			<div className="flex flex-col gap-4 w-full max-w-xs">
				<Link
					href="/online"
					className="bg-button border-b-4 border-button-border text-background font-bold flex items-center justify-center gap-3 py-5 px-6 rounded-xl text-lg transition-all duration-200 hover:bg-button-hover hover:scale-95 active:scale-90"
				>
					<UsersRound size={24} />
					Play with Friends
				</Link>

				<Link
					href="/offline"
					className="bg-button border-b-4 border-button-border text-background font-bold flex items-center justify-center gap-3 py-5 px-6 rounded-xl text-lg transition-all duration-200 hover:bg-button-hover hover:scale-95 active:scale-90"
				>
					<Gamepad2 size={24} />
					Play Offline
				</Link>
			</div>

		</main>
	);
}