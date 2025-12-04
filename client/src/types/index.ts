import dayjs from "dayjs";

export type ResponseData = {
  desk: Desk;
  tableTops: tableTops[];
  bootSummaries: BootSummary[];
  desks: Desk[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  games: Game[];
  roles: Role[];
  users: User[];
  logininfos: LoginInfo[];
  sessionCount: number;
  lastRound: GameRound;
  results: Result[];
  member: Member[];
  dailyReports: DailyReport[];
  memberAgentResults: AgentMemberResult[];
  agentSubAngentResults: AgentSubAngentResults[];
  membersBets: MembersBets[];
};

export type Response = {
  success: boolean;
  message: string;
  data: ResponseData;
};

export type FilterField = {
  key: keyof FilterValues;
  type: FieldType;
  name: string;
  options?: { label: string; value: string }[];
};

export type FieldType = "text" | "select" | "date";

export type FilterValues = {
  yesterday?: dayjs.Dayjs;
  today?: dayjs.Dayjs;
  lastweek?: dayjs.Dayjs;
  thisweek?: dayjs.Dayjs;
  lastmonth?: dayjs.Dayjs;
  thismonth?: dayjs.Dayjs;
  start?: dayjs.Dayjs;
  end?: dayjs.Dayjs;
};

export type SetValuesFn = <K extends keyof FilterValues>(
  key: K,
  value: FilterValues[K]
) => void;

export type Game = {
  id: number;
  name: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
};
export type Desk = {
  id: number;
  name: string;
  game_id: number;
  game: Game;
  baccarat_type: string;
  desk_no: number;
  position: number;
  createdAt: Date;
  updatedAt: Date;
};

export type tableTops = {
  id: number;
  desk_no: number | string;
  name: string;
  total_amount: number;
  win_total_amount: number;
  lose_total_amount: number;
  valid_total_amount: number;
  wash_code_volume: number;
  water_bill: number;
};

export type BootSummary = {
  id: number;
  total_sessions: number;
  total_amount: number;
  win_total_amount: number;
  lose_total_amount: number;
  valid_total_amount: number;
  wash_code_volume: number;
  commission_fee?: number;
};

export type Role = {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};
export type User = {
  id: number;
  account: string;
  name: string;
  balance: number;
  createdAt: string | null;
  updatedAt: string | null;
  code_type?: string;
  status?: string;
};

export type LoginInfo = {
  id: number;
  user_id: number;
  site: string;
  createdAt: Date;
  updatedAt: Date;
};

export type GameRound = {
  id: number;
  session_id: number;
  round_no: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Result = {
  id?: number;
  key: string;
  name: string;
  ratio?: number;
  position?: number;
  tieCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
};

export type PlayerLoginLogs = {
  serial_number: string;
  account_no: string;
  state: string;
  dateTime: string;
  device: string;
  browser: string;
  ip_location: string;
};

export type OnlinePlayers = {
  bet_slip: string;
  id: number;
  account_no: string;
  name: string;
  upper_agent: string;
  general_agent: string;
  memeber_balance: number;
};

export type UsersSearch = {
  serial_number: string;
  identity: string;
  account: string;
  nickname: string;
  status: string;
  amount: string;
  lump_sum: number;
  ratio: number;
  account_for: string;
  created_at: string;
  updated_at: string;
  transfer: string;
};

export type Agent = {
  id: number;
  name: string;
  nickname: string;
  limit: string;
  account_for: string;
  remain_amount: number;
  total_balance: number;
  ratio: string;
  status: string;
};
export type Member = {
  id: number;
  name: string;
  account: string;
  balance: number;
  state: string;
  code_type: string | null;
  status: string;
};

export type DailyReport = {
  date: string;
  total_amount: number;
  valid_amount: number;
  wash_code_amount: number;
  wash_code_payment: number;
  total_win_lose: number;
  win_total_amount: number;
  lose_total_amount: number;
};

export type AgentMemberResult = {
  total_amount: number;
  valid_amount: number;
  wash_code_amount: number;
  wash_code_payment: number;
  total_win_lose: number;
  win_total_amount: number;
  lose_total_amount: number;
};

export type AgentSubAngentResults = {
  manager_account: string;
  manager_name: string;
  creator_account: string;
  total_amount: number;
  valid_amount: number;
  wash_code_amount: number;
  wash_code_payment: number;
  total_win_lose: number;
  win_total_amount: number;
  lose_total_amount: number;
};

export type MembersBets = {
  member_account_name: string;
  member_name: string;
  total_amount: number;
  valid_amount: number;
  wash_code_amount: number;
  wash_code_payment: number;
  total_win_lose: number;
  win_total_amount: number;
  lose_total_amount: number;
};

export type CodeLookups = {
  id: number;
  order_number: number;
  account_number: string;
  real_name: string;
  desk_name: string;
  bureau: number;
  bet_name: string;
  betting_amount: number;
  valid_amount: number;
  commission: number;
  win_loss_amount: number;
  remaining_amount: number;
  win_loss_result: boolean;
  actual_round_results: string;
  betting_time: Date;
  payment_time: Date;
  ip_address: string;
  bet_state: boolean;
  not_cancel: boolean;
};

export type CodeLookupData = {
  data: {
    code_look_up: CodeLookups[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
    summary_result: SummaryResults[];
  };
};

export type SummaryResults = {
  total_betting_amount: number;
  total_valid_amount: number;
  total_win_loss_amount: number;
  total_rows: number;
  total_commission: number;
};
