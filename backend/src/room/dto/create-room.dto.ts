import { IsString, MinLength, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateRoomDto {
	@Transform(({ value }) =>
		typeof value === 'string' ? value.trim() : value
	)
	@IsString()
	@MinLength(3)
	@MaxLength(30)
	name!: string;

	@Transform(({ value }) =>
		typeof value === 'string' ? value.trim() : value
	)
	@IsString()
	@MinLength(3)
	@MaxLength(20)
	username!: string;
}