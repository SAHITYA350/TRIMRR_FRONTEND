import {PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export default function DeviceStats({stats}) {
  const deviceCount = stats.reduce((acc, item) => {
    const device = item.device || "desktop";
    if (!acc[device]) {
      acc[device] = 0;
    }
    acc[device]++;
    return acc;
  }, {});

  const result = Object.keys(deviceCount).map((device) => ({
    name: device.charAt(0).toUpperCase() + device.slice(1),
    value: deviceCount[device],
  }));

  return (
    <div className="w-full h-[350px] flex flex-col items-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip 
            contentStyle={{ borderRadius: "12px", backgroundColor: "#0f172a", border: "1px solid #1e293b", color: "#fff" }}
            itemStyle={{ color: "#fff" }}
            cursor={{ fill: "transparent" }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={40}
            formatter={(value, entry) => (
              <span className="text-gray-300 font-medium ml-2">
                {value}: <span className="text-white font-bold">{entry.payload.value} clicks</span>
              </span>
            )}
          />
          <Pie
            data={result}
            labelLine={false}
            label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
            labelPosition="inside"
            outerRadius={105}
            innerRadius={60}
            dataKey="value"
            cx="50%"
            cy="50%"
            paddingAngle={2}
          >
            {result.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke="rgba(255,255,255,0.05)"
                strokeWidth={2}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
