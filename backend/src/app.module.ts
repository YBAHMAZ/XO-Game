import { Module } from '@nestjs/common';
import { GameModule } from './game/game.module.js';
import { RoomModule } from './room/room.module.js';

@Module({
  imports: [GameModule, RoomModule],
})
export class AppModule {}
