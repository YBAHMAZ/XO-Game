import { Injectable } from "@nestjs/common";
import { Cell, GameState, PlayerSymbol, Room } from "./game.types.js";
import { WsException } from "@nestjs/websockets";

@Injectable()
export class GameService {
	private initializeGame(room: Room): GameState {
		room.game = {
			board: Array<Cell>(9).fill(null),
			currentTurn: 'X',
			winner: null,
			isDraw: false,
			status: 'PLAYING'
		};

		room.status = 'PLAYING';
		room.rematchVotes.clear();

		return room.game;
	}

	startGame(room: Room) {
		if (room.players.length !== 2) throw new WsException("Two players are required")
		if (room.status !== "WAITING") throw new WsException("Room is not ready to start")
		if (room.game !== null) throw new WsException("Game already initialized")

		return this.initializeGame(room);
	}

	private checkWinner(board: Cell[]): PlayerSymbol | null {
		//*	check rows-------------------------
		if (board[0] === board[1] && board[1] === board[2] && board[2] !== null)
			return board[0];
		if (board[3] === board[4] && board[4] === board[5] && board[5] !== null)
			return board[3];
		if (board[6] === board[7] && board[7] === board[8] && board[8] !== null)
			return board[6];
		//*	check columns-------------------------
		if (board[0] === board[3] && board[3] === board[6] && board[6] !== null)
			return board[0];
		if (board[1] === board[4] && board[4] === board[7] && board[7] !== null)
			return board[1];
		if (board[2] === board[5] && board[5] === board[8] && board[8] !== null)
			return board[2];
		//*	check slanted-------------------------
		if (board[0] === board[4] && board[4] === board[8] && board[8] !== null)
			return board[0];
		if (board[2] === board[4] && board[4] === board[6] && board[6] !== null)
			return board[2];
		return null
	}

	private finishGame(room: Room, winner: PlayerSymbol | null): void {
		if (!room.game) throw new WsException('Game is not initialized');

		room.game.winner = winner;
		room.game.isDraw = winner === null;
		room.game.status = 'FINISHED';
		room.status = 'FINISHED';
	}

	makeMove(socketId: string, room: Room, position: number) {
		if (room.status !== 'PLAYING') throw new WsException("Room is not in playing state")
		if (!room.game) throw new WsException("Game is not initialized")
		if (room.game.status !== 'PLAYING') throw new WsException("Game is not in progress")

		const player = room.players.find((p) => p.socketId === socketId);
		if (!player) throw new WsException("You are not a player in this room")
		if (player.symbol !== room.game.currentTurn) throw new WsException('It is not your turn');
		if (room.game.board[position] !== null) throw new WsException("This cell is already occupied")

		room.game.board[position] = player.symbol;
		const winner = this.checkWinner(room.game.board)
		if (winner !== null) {
			this.finishGame(room, winner);
		}
		else if (room.game.board.every((cell) => cell !== null)) {
			this.finishGame(room, null);
		}
		else {
			room.game.currentTurn = player.symbol === 'X' ? 'O' : 'X';
		}
		return room.game;
	}

	requestRematch(socketId: string, room: Room): boolean {
		if (room.status !== "FINISHED") throw new WsException("Room is not in finished state");
		if (room.game === null) throw new WsException("Game is not initialized");
		if (room.game.status !== "FINISHED") throw new WsException("Game is not finished");
		if (room.players.length !== 2) throw new WsException("Not enough players");
		if (!room.players.some((p) => p.socketId === socketId)) throw new WsException("You are not a player in this room");
		room.rematchVotes.add(socketId);
		return room.rematchVotes.size === 2;
	}

	restartGame(room: Room): GameState {
		if (room.status !== 'FINISHED')
			throw new WsException('Room is not in finished state');

		if (!room.game)
			throw new WsException('Game is not initialized');

		if (room.game.status !== 'FINISHED')
			throw new WsException('Game is not finished');

		if (room.players.length !== 2)
			throw new WsException('Not enough players');

		if (!room.players.every((p) => room.rematchVotes.has(p.socketId)))
			throw new WsException('Both players must accept the rematch');

		return this.initializeGame(room);
	}
}