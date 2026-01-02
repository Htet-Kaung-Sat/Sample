import { LoginInfo } from "./LoginInfo";
import { Role } from "./Role";
import { User } from "./User";

/* import dayjs from "dayjs"; */
export type Response = {
  success: boolean;
  message: string;
  data: ResponseData;
};

export type ResponseData = {
  // common
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  users: User[];
  rateLimits: RateLimit[]; // New User
  loginInfos: LoginInfo[]; // Player Login Log Screen
  betRateLimits: BetRateLimit[]; // Account Information Screen

  onlinePlayers: OnlinePlayers[]; // OnlinePlayer Screen

  // betResult.ts
  codeLookups: CodeLookups[]; // Code Lookup Screen
  summaryResult: SummaryResults[]; // Code Lookup Screen
  totalData: TotalData[]; // Summary Report Screen
  summaryReports: SummaryReports[]; // Summary Report Screen
  directMembers: DirectMembers[]; // Summary Report Screen
  dailyReports: DailyReports[]; // Daily Report Screen

  // desk.ts
  desks: Desk[];
  desk: Desk;
  tabletopReports: TabletopReports[]; // Tabletop Report Screen

  // scanner.ts
  scanners: Scanner[];

  // game.ts
  games: Game[];
  sessionCount: number; // Game Informations
  lastRound: GameRound; // Game Informations

  // gameSession.ts
  bootReports: BootReports[]; // Boot Report Screen

  //operationLog.ts
  operationLogs: OperationLogs[];

  // result.ts
  results: Result[];

  // role.ts
  roles: Role[];

  // betresult.ts

  /* 
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  games: Game[];
  users: User[];
  logininfos: LoginInfo[];
  sessionCount: number;
  lastRound: GameRound;
  results: Result[]; */

  niuniuResults: NiuniuResult[];
  winCount: WinCount;
};

export type ModifyUser = {
  account: string;
  screen_name: string;
  ip_location: string;
  locking: string;
  event: string;
};

export type RateLimit = {
  id: number;
  account: string;
  game_id: number;
  game_name: string;
  rate_limit_id: number;
  bet_rate: string;
};

export type NewUserRateLimitSave = {
  user_id: number;
  ip_location: string;
  screen_name: string;
  rate_limits: {
    game_id?: number;
    rate_limit_id: number;
  }[];
};

export type BetRateLimit = {
  id: number;
  game_name: string;
  bet_name: string;
  game_min_bet: number;
  game_max_bet: number;
  result_min_bet: number;
  result_max_bet: number;
};

export type OnlinePlayers = {
  desk_session_round: string;
  betting_time: number;
  betting_area: string;
  bets: string;
  ip: string;
};

/* Code Lookup Screen */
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
  cancel_flg: boolean;
};
export type SummaryResults = {
  total_betting_amount: number;
  total_valid_amount: number;
  total_win_loss_amount: number;
  total_rows: number;
  total_commission: number;
};

/* Summary Report Screen */
export type TotalData = {
  total_amount: number;
  valid_total_amount: number;
  wash_code_amount: number;
  win_lose_total_amount: number;
  wash_code_payment: number;
  total_win_lose: number;
};
export type SummaryReports = {
  id: number;
  account: string;
  real_name: string;
  name: string;
  remaining_amount: number;
  total_balance: number;
  total_amount: number;
  valid_total_amount: number;
  wash_code_amount: number;
  win_lose_total_amount: number;
  washing_ratio: number;
  wash_code_payment: number;
  actual_win_lose: number;
  account_for: number;
  divided_into: number;
  share: number;
  superior_divide: number;
  action: boolean;
};
export type DirectMembers = {
  id: number;
  account: string;
  real_name: string;
  name: string;
  remaining_amount: number;
  total_amount: number;
  valid_total_amount: number;
  wash_code_amount: number;
  win_lose_total_amount: number;
  washing_ratio: string;
  wash_code_payment: number;
  actual_win_lose: number;
};

// desk.ts
/* Tabletop Screen */
export type TabletopReports = {
  id: number;
  desk_no: number | string;
  name: string;
  total_amount: number;
  win_lose_total_amount: number;
  valid_total_amount: number;
  wash_code_volume: number;
  water_bill: number;
};

// gameSession.ts
/* Boot Report Screen */
export type BootReports = {
  id: number;
  shoe_size: string;
  total_amount: number;
  valid_total_amount: number;
  win_lose_total_amount: number;
  wash_code_volume: number;
  commission_fee?: number;
};

/* Daily Report Screen */
export type DailyReports = {
  date: string;
  total_amount: number;
  valid_total_amount: number;
  wash_code_amount: number;
  win_lose_total_amount: number;
  wash_code_payment: number;
  total_win_lose: number;
};

// desks table
export type Desk = {
  id: number;
  game_id: number;
  name: string;
  game?: Game;
  baccarat_type: string;
  desk_no: number;
  position: number;
  createdAt: Date;
  updatedAt: Date;
};

//scanners table
export type Scanner = {
  id: number;
  name: string;
  desk_id: number;
  com_port: string;
  serial_number: string;
  position: number;
  desk: Desk;
  createdAt: Date;
  updatedAt: Date;
};

// gamerounds table
export type GameRound = {
  id: number;
  session_id: number;
  round_no: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

// games table
export type Game = {
  id: number;
  name: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
};

// gamesessions table
export type GameSession = {
  id: number;
  desk_id: number;
  user_id: number;
  session_no: number;
  status: string;
  start_time: Date;
  end_time: Date;
  createdAt: Date;
  updatedAt: Date;
};

// results table
export type Result = {
  id?: number;
  game_id?: number;
  baccarat_type?: string;
  position?: number;
  key: string;
  name?: string;
  ratio?: number;
  createdAt?: Date;
  updatedAt?: Date;
};

// roundresults table
export type RoundResult = {
  id: number;
  round_id: number;
  result_id: number;
  createdAt: Date;
  updatedAt: Date;
};

// transactions table
export type Transaction = {
  id: number;
  bet_result_id: number;
  transaction_type: string;
  before_amount: number;
  after_amount: number;
  createdAt: Date;
  updatedAt: Date;
};

export type OperationLogs = {
  id?: number;
  operator_user_id: number;
  action: string;
  action_display?: string;
  operated_user_id: number;
  description?: string;
  operation_id?: number;
  ip_location: string;
  remark?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

/* export type FilterField = {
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
}; */

export type NiuniuResult = {
  banker: number | string;
  player1?: number | string;
  player2?: number | string;
  player3?: number | string;
  player1Win?: boolean;
  player2Win?: boolean;
  player3Win?: boolean;
};

export type WinCount = {
  player1: number;
  player2: number;
  player3: number;
};

export type UserNetAmount = {
  user_id: number;
  win_amount: number;
  lose_amount: number;
  net_amount: number;
};
