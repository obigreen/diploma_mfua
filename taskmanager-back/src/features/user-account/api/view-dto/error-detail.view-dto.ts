import {ApiProperty} from "@nestjs/swagger";

export class ErrorDetailViewDto {
    @ApiProperty({ description: 'Error message describing what went wrong' })
    message: string;

    @ApiProperty({ description: 'The field that caused the error (optional)', required: false })
    field?: string;
}