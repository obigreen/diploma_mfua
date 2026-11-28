import {ApiProperty} from "@nestjs/swagger";
import {ErrorDetailViewDto} from "./error-detail.view-dto";

export class ErrorMessageViewDto {
    @ApiProperty({
        description: 'A list of error messages with details about the errors',
        type: [ErrorDetailViewDto],
    })
    errorMessages: ErrorDetailViewDto[];
}