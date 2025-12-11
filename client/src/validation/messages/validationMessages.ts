//General
const requiredMsg = (field: string) => `${field}是必填栏位`;
const mismatchMsg = (field1: string, field2: string) =>
  `${field1}与${field2}不相符`;
const minLengthMsg = (field: string, len: number) =>
  `${field}最少需要${len}个字`;
const maxLengthMsg = (field: string, len: number) =>
  `${field}最多只能有${len}个字`;

//Password
const passwordMatchMsg = (field1: string, field2: string) =>
  `${field1}与${field2}不相符`;
const strongPasswordMsg = () =>
  `密码必须至少包含1个大写字母、1个小写字母、1个数字和、1个特殊字符。`;
// Generic pattern / regex
const patternMismatchMsg = (field: string, format: string) =>
  `${field}格式不正确.格式:${format}`;
const passwordEqualMsg = (field1: string, field2: string) =>
  `${field1}不得与${field2}相同`;

// Email
const invalidEmailMsg = (field: string) => `${field}必须是有效的电子邮件`;

// Numbers
const minValueMsg = (field: string, min: number) => `${field}最小值为${min}`;
const maxValueMsg = (field: string, max: number) => `${field}最大值为${max}`;
const integerMsg = (field: string) => `${field}必须是整数`;

// Select / Dropdown
const selectRequiredMsg = (field: string) => `请选择${field}`;

// Checkbox / Radio
const checkboxRequiredMsg = (field: string) => `请勾选${field}`;
const radioRequiredMsg = (field: string) => `请选择${field}`;

// URL
const invalidUrlMsg = (field: string) => `${field}必须是有效的网址`;

// File Upload
const fileRequiredMsg = (field: string) => `请上传${field}`;
const fileSizeMsg = (field: string, sizeMB: number) =>
  `${field}文件大小不能超过${sizeMB}MB`;
const fileTypeMsg = (field: string, types: string) =>
  `${field}文件类型必须为${types}`;

// Date
const dateRequiredMsg = (field: string) => `请选择${field}日期`;
const minDateMsg = (field: string, date: string) =>
  `${field}日期不能早于${date}`;
const maxDateMsg = (field: string, date: string) =>
  `${field}日期不能晚于${date}`;

export {
  requiredMsg,
  mismatchMsg,
  minLengthMsg,
  maxLengthMsg,
  passwordMatchMsg,
  strongPasswordMsg,
  patternMismatchMsg,
  passwordEqualMsg,
  invalidEmailMsg,
  minValueMsg,
  maxValueMsg,
  integerMsg,
  selectRequiredMsg,
  checkboxRequiredMsg,
  radioRequiredMsg,
  invalidUrlMsg,
  fileRequiredMsg,
  fileSizeMsg,
  fileTypeMsg,
  dateRequiredMsg,
  minDateMsg,
  maxDateMsg,
};
