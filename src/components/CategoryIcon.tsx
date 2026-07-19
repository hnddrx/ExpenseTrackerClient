import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import DirectionsBusRoundedIcon from "@mui/icons-material/DirectionsBusRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import LocalDiningRoundedIcon from "@mui/icons-material/LocalDiningRounded";
import PaidRoundedIcon from "@mui/icons-material/PaidRounded";
import RepeatRoundedIcon from "@mui/icons-material/RepeatRounded";
import SavingsRoundedIcon from "@mui/icons-material/SavingsRounded";
import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";
import TravelExploreRoundedIcon from "@mui/icons-material/TravelExploreRounded";
import type { SvgIconProps } from "@mui/material/SvgIcon";

const categoryIcons = {
  category: CategoryRoundedIcon,
  shopping: ShoppingBagRoundedIcon,
  home: HomeRoundedIcon,
  food: LocalDiningRoundedIcon,
  transport: DirectionsBusRoundedIcon,
  health: FavoriteRoundedIcon,
  travel: TravelExploreRoundedIcon,
  salary: PaidRoundedIcon,
  subscriptions: RepeatRoundedIcon,
  savings: SavingsRoundedIcon
} as const;

type CategoryIconProps = SvgIconProps & {
  name?: string | null;
};

export function CategoryIcon({ name, ...props }: CategoryIconProps) {
  const normalizedName = name?.trim().toLowerCase() as keyof typeof categoryIcons | undefined;
  const Icon = normalizedName && categoryIcons[normalizedName]
    ? categoryIcons[normalizedName]
    : CategoryRoundedIcon;

  return <Icon {...props} />;
}
