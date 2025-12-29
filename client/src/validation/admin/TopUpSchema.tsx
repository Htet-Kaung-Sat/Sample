import * as yup from "yup";
import {
  integerMsg,
  minValueMsg,
  requiredMsg,
} from "../messages/ValidationMessages";

export const TopUpSchema = yup.object({
  amount: yup
    .number()
    .required(requiredMsg())
    .typeError(integerMsg())
    .moreThan(0, minValueMsg(1)),
  status: yup.string().required(requiredMsg()),
  remark: yup.string().notRequired().default(""),
});
