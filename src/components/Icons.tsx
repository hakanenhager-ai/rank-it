import {
  Briefcase,
  Coffee,
  Flame,
  Heart,
  PenLine,
  Plane,
  Sparkles,
  Star,
  Trophy,
  Tv,
  Utensils,
  Zap,
} from 'lucide-react';
import { CategoryDefinition } from '@/types/game';

interface CategoryIconProps {
  name: CategoryDefinition['iconName'];
  className?: string;
}

export function CategoryIcon({ name, className = 'w-4 h-4' }: CategoryIconProps) {
  switch (name) {
    case 'Utensils':
      return <Utensils className={className} />;
    case 'Tv':
      return <Tv className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Star':
      return <Star className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Coffee':
      return <Coffee className={className} />;
    case 'Heart':
      return <Heart className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Plane':
      return <Plane className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'PenLine':
      return <PenLine className={className} />;
  }
}
