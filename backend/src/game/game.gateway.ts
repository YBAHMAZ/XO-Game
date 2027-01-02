import { Logger, UsePipes, ValidationPipe } from "@nestjs/common";
import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io'
import { RoomService } from "../room/room.service.js";
import { CreateRoomDto } from "../room/dto/create-room.dto.js";
import { JoinRoomDto } from "../room/dto/join-room.dto.js";
import { GameService } from "./game.service.js";
import { MakeMoveDto } from "./dto/make-move.dto.js";

@WebSocketGateway({
	cors: {
		origin: 'http://localhost:3000',
	}
})
@UsePipes(new ValidationPipe({
	whitelist: true,
	forbidNonWhitelisted: true,
	transform: true,
	exceptionFactory: (errors) => new WsException(errors),
}))
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {

	constructor(
		private readonly roomService: RoomService,
		private readonly gameService: GameService
	) { }

	private readonly logger = new Logger(GameGateway.name);

	@WebSocketServer()
	server: Server;

	handleConnection(client: Socket) {
		this.logger.log(`Player connected: ${client.id}`);
	}

	handleDisconnect(client: Socket) {
		const room = this.roomService.findPlayerRoom(client.id);

		if (!room) return;

		const res = this.roomService.leaveRoom(client.id);

		if (!res.deleted) {
			this.server.to(res.roomId).emit('player-left', {
				username: res.player.username,
				symbol: res.player.symbol
			});
		} else {
			this.server.to(res.roomId).emit('room-closed');
			this.server.in(res.roomId).socketsLeave(res.roomId);
		}
	}

	@SubscribeMessage('create-room')
	async handleCreateRoom(
		@MessageBody() dto: CreateRoomDto,
		@ConnectedSocket() client: Socket
	) {
		const room = this.roomService.createRoom(dto.name, client.id, dto.username);
		await client.join(room.id);
		return {
			success: true,
			room,
		};
	}

	@SubscribeMessage('join-room')
	async handleJoinRoom(
		@MessageBody() dto: JoinRoomDto,
		@ConnectedSocket() client: Socket
	) {
		const room = this.roomService.joinRoom(dto.roomId, client.id, dto.username);
		await client.join(room.id)
		const game = this.gameService.startGame(room);

		client.to(room.id).emit('player-joined', {
			socketId: client.id,
			username: dto.username,
			symbol: 'O'
		});

		this.server.to(room.id).emit('game-started', game)

		return {
			success: true,
			room,
		};
	}

	@SubscribeMessage('leave-room')
	async handleLeaveRoom(@ConnectedSocket() client: Socket) {
		const res = this.roomService.leaveRoom(client.id);
		if (!res.deleted) {
			await client.leave(res.roomId);
			client.to(res.roomId).emit('player-left', {
				username: res.player.username,
				symbol: res.player.symbol
			})

		}
		else {
			client.to(res.roomId).emit('room-closed', {
				roomId: res.roomId,
				reason: "Host left the room"
			})
			this.server.socketsLeave(res.roomId);
		}
		return {
			success: true,
			roomId: res.roomId,
		}
	}

	@SubscribeMessage('make-move')
	handleMakeMove(
		@MessageBody() dto: MakeMoveDto,
		@ConnectedSocket() client: Socket
	) {
		const room = this.roomService.findPlayerRoom(client.id);
		if (!room) throw new WsException("You are not in a room")
		const game = this.gameService.makeMove(client.id, room, dto.position);
		this.server.to(room.id).emit('game-updated', game);
		if (game.status === 'FINISHED') {
			this.server.to(room.id).emit('game-ended', {
				winner: game.winner,
				isDraw: game.isDraw
			});
		}

		return { success: true }
	}

	@SubscribeMessage('request-rematch')
	handleRequestRematch(@ConnectedSocket() client: Socket) {
		const room = this.roomService.findPlayerRoom(client.id);
		if (!room) throw new WsException("You are not in a room")
		const restart = this.gameService.requestRematch(client.id, room);
		if (!restart) {
			client.to(room.id).emit('rematch-requested');
		} else {
			const game = this.gameService.restartGame(room);
			this.server.to(room.id).emit('game-started', game);
		}
		return {
			success: true,
			started: restart
		}
	}
}