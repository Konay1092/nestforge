import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { Controller, Get } from "@nestjs/common";
import { AppService } from "./app.service";

@ApiTags("Welcome")
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOkResponse({
    description: "Application greeting",
    content: {
      "text/html": { schema: { type: "string", example: "NestForge API" } },
    },
  })
  getWelcomeMessage(): string {
    return this.appService.getWelcomeMessage();
  }
}
