import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const bettingLimits = [
  {
    game: "百家乐",
    minBet: 10,
    maxBet: 5000,
    bets: [
      { name: "莊贏", max: 5000, min: 10 },
      { name: "閒贏", max: 5000, min: 10 },
      { name: "打和", max: 500, min: 10 },
      { name: "閒對", max: 500, min: 10 },
      { name: "莊對", max: 500, min: 10 },
      { name: "超級6", max: 500, min: 10 },
      { name: "大", max: 500, min: 10 },
      { name: "小", max: 500, min: 10 },
      { name: "完美對子", max: 500, min: 10 },
      { name: "任意對子", max: 500, min: 10 },
    ],
  },
  {
    game: "龙虎",
    minBet: 10,
    maxBet: 5000,
    bets: [
      { name: "龍", max: 5000, min: 10 },
      { name: "虎", max: 5000, min: 10 },
      { name: "和", max: 500, min: 10 },
      { name: "龍單", max: 500, min: 10 },
      { name: "龍雙", max: 500, min: 10 },
      { name: "虎雙", max: 500, min: 10 },
      { name: "虎單", max: 500, min: 10 },
    ],
  },
  {
    game: "牛牛",
    minBet: 10,
    maxBet: 5000,
    bets: [
      { name: "莊1平倍", max: 5000, min: 10 },
      { name: "莊1翻倍", max: 5000, min: 10 },
      { name: "莊2平倍", max: 5000, min: 10 },
      { name: "莊2翻倍", max: 5000, min: 10 },
      { name: "莊3平倍", max: 5000, min: 10 },
      { name: "莊3翻倍", max: 5000, min: 10 },
      { name: "閒1平倍", max: 5000, min: 10 },
      { name: "閒1翻倍", max: 5000, min: 10 },
      { name: "閒2平倍", max: 5000, min: 10 },
      { name: "閒2翻倍", max: 5000, min: 10 },
      { name: "閒3平倍", max: 5000, min: 10 },
      { name: "閒3翻倍", max: 5000, min: 10 },
    ],
  },
];

const AccountInformation = () => {
  return (
    <>
      <div className="w-full max-w-md p-1 border border-gray-300 rounded-md">
        <table className="w-full table-auto">
          <tbody>
            <tr>
              <td className="font-semibold py-1 text-right">ID：</td>
              <td>8468</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">帐号：</td>
              <td>jk66662</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">姓名：</td>
              <td>李总测试占成号</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">帐号状态：</td>
              <td>正常</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">馀额：</td>
              <td>5061</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">注册时间：</td>
              <td>2024-09-17 13:56:40</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">占成：</td>
              <td>10%</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">重置类型：</td>
              <td>双边洗码</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">洗码比例：</td>
              <td>0.9%</td>
            </tr>
            <tr>
              <td className="font-semibold py-1 text-right">洗码类型：</td>
              <td>比例上分</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="space-y-6 my-2 sm:w-full md:w-full lg:w-2/3">
        {bettingLimits.map((game) => (
          <div key={game.game}>
            <h2 className="text-lg font-semibold">{game.game}</h2>({game.minBet}{" "}
            - {game.maxBet})
            <Table className="table-auto border-collapse border border-gray-300 mt-1">
              <TableHeader className="border border-gray-300">
                <TableRow>
                  {game.bets.map((bet) => (
                    <TableHead
                      key={bet.name}
                      className="border border-gray-300"
                    >
                      {bet.name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  {game.bets.map((bet) => (
                    <TableCell
                      key={`${bet.name}-max`}
                      className="border border-gray-300 p-1"
                    >
                      {bet.max}
                    </TableCell>
                  ))}
                </TableRow>
                <TableRow>
                  {game.bets.map((bet) => (
                    <TableCell
                      key={`${bet.name}-min`}
                      className="border border-gray-300 p-1"
                    >
                      {bet.min}
                    </TableCell>
                  ))}
                </TableRow>
              </TableBody>
            </Table>
          </div>
        ))}
      </div>
    </>
  );
};

export default AccountInformation;
