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

}
