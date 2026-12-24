import { PartialType, PickType } from "@nestjs/swagger";
import { CreateUserDto } from "src/user/dto/create-user.dto";

export class UpdateProfileDto extends PartialType(
  PickType(CreateUserDto, [
    "email",
    "fullName",
    "phone",
    "profileImageUrl",
  ] as const),
) {}
