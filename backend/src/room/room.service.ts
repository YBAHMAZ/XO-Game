import { Injectable } from '@nestjs/common';
import { Player, Room } from '../game/game.types.js';
import { WsException } from '@nestjs/websockets';
import { randomUUID } from 'node:crypto';

@Injectable()
export class RoomService {
	private readonly rooms = new Map<string, Room>();

	createRoom(name: string, socketId: string, username: string): Room {
		if (this.findPlayerRoom(socketId)) throw new WsException('You are already in room');

		const player: Player = {
			socketId,
			username,
			symbol: 'X',
		};
		const room: Room = {
			id: randomUUID(),
			name,
			players: [player],
			status: 'WAITING',
			game: null,
			rematchVotes: new Set(),
			createdAt: new Date(),
		};

		this.rooms.set(room.id, room);

		return room;
	}

	getRoom(roomId: string): Room | undefined {
		return this.rooms.get(roomId);
	}

	getRooms(): Room[] {
		return [...this.rooms.values()]
	}

	deleteRoom(roomId: string): boolean {
		return this.rooms.delete(roomId);
	}

	findPlayerRoom(socketId: string): Room | undefined {
		for (const room of this.rooms.values()) {
			if (room.players.some(player => player.socketId === socketId))
				return room;
		}

		return undefined;
	}

	getAvailableRooms(): Room[] {
		const rooms = this.getRooms();
		return rooms.filter((r) => r.status === "WAITING" && r.players.length === 1);
	}

	joinRoom(roomId: string, socketId: string, username: string): Room {
		const room = this.getRoom(roomId);

		if (!room) throw new WsException('Room not found');
		if (this.findPlayerRoom(socketId)) throw new WsException('You are already in room');
		if (room.players.length !== 1) throw new WsException("Room capacity is invalid or full");
		if (room.status !== "WAITING") throw new WsException('Room is not available');
		const player: Player = {
			socketId,
			username,
			symbol: 'O',
		};
		room.players.push(player);
		return room;
	}

	leaveRoom(socketId: string) {
		const room = this.findPlayerRoom(socketId);
		if (!room) throw new WsException('You are already out of room');
		const player = room.players.filter((p) => p.socketId === socketId)[0];
		const deleted = player.symbol === 'X'
		if (deleted) {
			this.deleteRoom(room.id);
		}
		else {
			room.players.pop();
			room.status = 'WAITING';
			room.game = null;
			room.rematchVotes.clear();
		}

		return {
			roomId: room.id,
			deleted,
			player,
		};
	}
}
