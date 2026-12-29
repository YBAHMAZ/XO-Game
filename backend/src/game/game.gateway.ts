import { Logger, UsePipes, ValidationPipe } from "@nestjs/common";
import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io'
import { RoomService } from "../room/room.service.js";
import { CreateRoomDto } from "../room/dto/create-room.dto.js";

@WebSocketGateway()
@UsePipes(new ValidationPipe({
	whitelist: true,
	forbidNonWhitelisted: true,
	transform: true,
	exceptionFactory: (errors) => new WsException(errors),
}))
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {

	constructor(private readonly roomService: RoomService) { }
	private readonly logger = new Logger(GameGateway.name);
	@WebSocketServer()
	server: Server;

	handleConnection(client: Socket) {
		this.logger.log(`Player connected: ${client.id}`);
	}

	handleDisconnect(client: Socket) {
		this.logger.warn(`Player disconnected: ${client.id}`);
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
}