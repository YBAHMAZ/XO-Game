import { IsString, MinLength, MaxLength, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';

export class JoinRoomDto {
	@IsUUID()
	roomId!: string;

	@Transform(({ value }) =>
		typeof value === 'string' ? value.trim() : value
	)
	@IsString()
	@MinLength(3)
	@MaxLength(20)
	username!: string;
}