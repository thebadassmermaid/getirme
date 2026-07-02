import { IsInt, IsString, Min, Max } from "class-validator";
export class AddItemDto { @IsString() itemId!: string; @IsInt() @Min(1) @Max(50) qty: number = 1; }
export class SetQtyDto { @IsInt() @Min(0) @Max(50) qty!: number; }
