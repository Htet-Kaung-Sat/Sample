import { DateTimePicker } from "@/components/shared/DatePicker";
import InputField from "@/components/shared/InputField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CodeLookup = () => {
  return (
    <div className="flex justify-evenly">
      <Card className="max-w-2xl w-full py-2">
        <CardContent>
          <fieldset>
            <form className="space-y-3">
              <div className="flex flex flex-col gap-2">
                <div className="w-full">
                  <Tabs defaultValue="code1">
                    <TabsList className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                      <TabsTrigger
                        value="code1"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        昨天
                      </TabsTrigger>

                      <TabsTrigger
                        value="code2"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        今天
                      </TabsTrigger>

                      <TabsTrigger
                        value="code3"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        上周
                      </TabsTrigger>

                      <TabsTrigger
                        value="code4"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        本周
                      </TabsTrigger>

                      <TabsTrigger
                        value="code5"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        本月
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <div className="w-full flex items-center gap-3">
                  <DateTimePicker label="从" />
                  <Icons.circleArrowRight className="mt-5" />
                  <DateTimePicker label="到" />
                </div>
                <div className="w-full">
                  <InputField
                    id="name"
                    label="客户帐号"
                    type="text"
                    required={false}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    id="parent\_name"
                    label="靴号"
                    type="text"
                    required={false}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    id="parent\_name"
                    label="口数"
                    type="text"
                    required={false}
                  />
                </div>
              </div>
              <div>
                <Button variant="info" type="submit">
                  <Icons.save />
                  查找
                </Button>
              </div>
            </form>
          </fieldset>
        </CardContent>
      </Card>
      <Card className="max-w-2xl w-full py-2">
        <CardContent>
          <fieldset>
            <form className="space-y-3">
              <div className="flex flex flex-col gap-2">
                <div className="w-full">
                  <Tabs defaultValue="code1">
                    <TabsList className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                      <TabsTrigger
                        value="code1"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        昨天
                      </TabsTrigger>

                      <TabsTrigger
                        value="code2"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        今天
                      </TabsTrigger>

                      <TabsTrigger
                        value="code3"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        上周
                      </TabsTrigger>

                      <TabsTrigger
                        value="code4"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        本周
                      </TabsTrigger>

                      <TabsTrigger
                        value="code5"
                        className="px-4 py-2 text-base font-medium rounded-md
                 data-[state=active]:bg-blue-600 data-[state=active]:text-white
                 hover:bg-blue-100 transition"
                      >
                        本月
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <div className="w-full flex items-center gap-3">
                  <DateTimePicker label="从" />
                  <Icons.circleArrowRight className="mt-5" />
                  <DateTimePicker label="到" />
                </div>
                <div className="w-full">
                  <InputField
                    id="name"
                    label="客户帐号"
                    type="text"
                    required={false}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    id="parent\_name"
                    label="靴号"
                    type="text"
                    required={false}
                  />
                </div>
                <div className="w-full">
                  <InputField
                    id="parent\_name"
                    label="口数"
                    type="text"
                    required={false}
                  />
                </div>
              </div>
              <div>
                <Button variant="info" type="submit">
                  <Icons.save />
                  查找
                </Button>
              </div>
            </form>
          </fieldset>
        </CardContent>
      </Card>
    </div>
  );
};

export default CodeLookup;
