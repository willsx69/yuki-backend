import { IsString } from "class-validator";

export class PayBillDto {
  @IsString()
  paymentMethodId: string;
}