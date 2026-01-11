
import { ItemType, FireSafetyTip } from './types';

export const GRID_SIZE = 7;
export const INITIAL_MOVES = 20;

export const ITEM_CONFIG: Record<ItemType, { icon: string; color: string; bg: string }> = {
  [ItemType.Extinguisher]: { icon: 'fa-fire-extinguisher', color: 'text-red-500', bg: 'bg-red-100' },
  [ItemType.Hydrant]: { icon: 'fa-faucet', color: 'text-blue-500', bg: 'bg-blue-100' },
  [ItemType.Helmet]: { icon: 'fa-hard-hat', color: 'text-yellow-500', bg: 'bg-yellow-100' },
  [ItemType.Axe]: { icon: 'fa-axe', color: 'text-orange-600', bg: 'bg-orange-100' },
  [ItemType.Truck]: { icon: 'fa-truck-medical', color: 'text-red-700', bg: 'bg-red-200' },
  [ItemType.Flame]: { icon: 'fa-fire', color: 'text-orange-500', bg: 'bg-orange-200' },
};

export const SAFETY_TIPS: FireSafetyTip[] = [
  {
    title: "厨房用火安全",
    content: "人走火灭。离开厨房前务必关闭燃气灶，防止干烧引发火灾。",
    icon: "fa-utensils"
  },
  {
    title: "电器安全",
    content: "不要在一个插线板上同时使用多个大功率电器，避免过载起火。",
    icon: "fa-plug"
  },
  {
    title: "灭火器口诀",
    content: "提拔握压：提瓶身、拔插销、握软管、压手柄。对准火源根部喷射。",
    icon: "fa-fire-extinguisher"
  },
  {
    title: "逃生常识",
    content: "发生火灾时，应弯腰低姿前行，用湿毛巾捂住口鼻，避免吸入有毒烟气。",
    icon: "fa-person-running"
  },
  {
    title: "禁堆杂物",
    content: "楼道是生命通道，严禁堆放废弃纸箱、电瓶车等杂物。",
    icon: "fa-ban"
  },
  {
    title: "火警电话",
    content: "发现火灾迅速拨打119。报警时讲清火灾地址、起火物、火势及姓名。",
    icon: "fa-phone"
  }
];
