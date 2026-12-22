import { Award, BadgeCheck, Bean, BookOpen, CalendarCheck, CalendarHeart, Compass, Crown, FlaskConical, Flame, Gamepad2, Gem, GraduationCap, Layers, Library, Map, Medal, Mountain, Palette, Sparkles, Square, Sun, Swords, Target, Trophy, Zap, type LucideIcon } from 'lucide-react'

const ICONS: Record<string, LucideIcon> = { Award, BadgeCheck, Bean, BookOpen, CalendarCheck, CalendarHeart, Compass, Crown, FlaskConical, Flame, Gamepad2, Gem, GraduationCap, Layers, Library, Map, Medal, Mountain, Palette, Sparkles, Square, Sun, Swords, Target, Trophy, Zap }

export function AchIcon({ name, size = 22 }: { name: string; size?: number }) {
  const I = ICONS[name] ?? Award
  return <I size={size} aria-hidden />
}
