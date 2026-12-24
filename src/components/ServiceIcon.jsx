import React from 'react';
import {
  Stethoscope,
  Smile,
  Eye,
  Pill,
  Receipt,
  ArrowDownCircle,
  ArrowUpCircle,
  HelpCircle,
  BookOpen,
  Landmark,
  UserPlus,
  Building2,
  Hospital,
  Clock,
} from 'lucide-react';

const ICON_MAP = {
  Stethoscope,
  Smile,
  Eye,
  Pill,
  Receipt,
  ArrowDownCircle,
  ArrowUpCircle,
  HelpCircle,
  BookOpen,
  Landmark,
  UserPlus,
  Building2,
  Hospital,
  Clock,
};

export default function ServiceIcon({ name, className = 'h-6 w-6' }) {
  const Icon = ICON_MAP[name] || Clock;
  return <Icon className={className} />;
}
