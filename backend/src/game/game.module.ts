import { Module } from "@nestjs/common";
import { GameGateway } from "./game.gateway.js";
import { RoomModule } from "../room/room.module.js";

@Module({
	imports: [RoomModule],
	providers: [GameGateway]
})
export class GameModule {}