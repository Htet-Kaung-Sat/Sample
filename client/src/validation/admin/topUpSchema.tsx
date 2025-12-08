import * as yup from "yup";
import { integerMsg, requiredMsg } from "../messages/validationMessages";

export const topUpSchema = yup.object({
  amount: yup
    .number()
    .required(requiredMsg("金额"))
    .typeError(integerMsg("金额")),
  status: yup.string().required(requiredMsg("来源")),
  remark: yup.string().required(requiredMsg("备注")),
});
