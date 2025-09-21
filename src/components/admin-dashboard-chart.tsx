'use client';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart as RechartsBarChart } from 'recharts';

const chartData = [
  { month: 'January', users: 186, itineraries: 80 },
  { month: 'February', users: 305, itineraries: 200 },
  { month: 'March', users: 237, itineraries: 120 },
  { month: 'April', users: 273, itineraries: 190 },
  { month: 'May', users: 209, itineraries: 130 },
  { month: 'June', users: 214, itineraries: 140 },
];

const chartConfig = {
  users: {
    label: 'Users',
    color: 'hsl(var(--chart-1))',
  },
  itineraries: {
    label: 'Itineraries',
    color: 'hsl(var(--chart-2))',
  },
};

export default function AdminDashboardChart() {
    return (
        <ChartContainer config={chartConfig} className="h-[350px] w-full">
            <ResponsiveContainer>
              <RechartsBarChart
                data={chartData}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="users"
                  fill="var(--color-users)"
                  radius={4}
                />
                <Bar
                  dataKey="itineraries"
                  fill="var(--color-itineraries)"
                  radius={4}
                />
              </RechartsBarChart>
            </ResponsiveContainer>
          </ChartContainer>
    );
}
