export type PlayerSymbol = 'X' | 'O';

export type Cell = PlayerSymbol | null;

export type GameStatus = 'PLAYING' | 'FINISHED';

export type RoomStatus = 'WAITING' | 'PLAYING' | 'FINISHED';

export type Player =  {
	socketId: string;
	username: string;
	symbol: PlayerSymbol;
}

export type GameState =  {
	board: Cell[];
	currentTurn: PlayerSymbol;
	winner: PlayerSymbol | null;
	status: GameStatus;
	isDraw: boolean;
}

export type Room =  {
	id: string;
	name: string;
	players: Player[];
	status: RoomStatus;
	game: GameState | null;
	createdAt: string;
}