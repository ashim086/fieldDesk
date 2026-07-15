import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export function getCssVar(name: string): string {
  if (typeof window === "undefined") return "#000";
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

export function getChartColors(count: number = 5): string[] {
  const colors: string[] = [];
  for (let i = 1; i <= count; i++) {
    colors.push(getCssVar(`--chart-${i}`));
  }
  return colors;
}

export function getTextColor(): string {
  if (typeof window === "undefined") return "#000";
  return document.documentElement.classList.contains("dark") ? "#fff" : "#000";
}
