import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
  getWelcomeMessage(): string {
    return `${process.env.APP_NAME || "NestForge"} API`;
  }
}
