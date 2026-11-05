// One shared icon map so every genre chip, card and picker in the
// app shows the same little symbol for the same genre.
import {
  Heart,
  Search,
  Zap,
  Users,
  GraduationCap,
  Feather,
  Wand2,
  Flame,
} from "lucide-react";

const map = {
  heart: Heart,
  search: Search,
  zap: Zap,
  users: Users,
  cap: GraduationCap,
  feather: Feather,
  wand: Wand2,
  flame: Flame,
} as const;

export function GenreIcon({
  icon,
  className,
}: {
  icon: string;
  className?: string;
}) {
  const Icon = map[icon as keyof typeof map] ?? Heart;
  return <Icon className={className} />;
}
