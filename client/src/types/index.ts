export type ResponseData = {
  desk: Desk;
  desks: Desk[];
  games: Game[];
  roles: Role[];
  users: User[];
  logininfos: LoginInfo[];
  sessionCount: number;
  lastRound: GameRound;
  results: Result[];
  dailyReport: DailyReport[];
};
export type Response = {
  success: boolean;
  message: string;
  data: ResponseData;
};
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
  createdAt: Date;
  updatedAt: Date;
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
export type Account = {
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
export type DailyReport = {
  date: string;
  total_amount: number;
  valid_amount: number;
  wash_code_amount: number;
  win_lose: number;
  wash_code_payment: number;
  total_win_lose: number;
};
