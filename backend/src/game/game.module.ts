import { Module } from "@nestjs/common";
import { GameGateway } from "./game.gateway.js";
import { RoomModule } from "../room/room.module.js";
import { GameService } from "./game.service.js";

@Module({
	imports: [RoomModule],
	providers: [GameGateway, GameService]
})
export class GameModule {}