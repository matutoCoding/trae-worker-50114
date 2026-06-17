export interface Aria {
  id: string;
  operaId: string;
  name: string;
  scene: string;
  mainPerformer: string;
  instruments: string[];
  audioUrl?: string;
}

export interface Opera {
  id: string;
  name: string;
  category: '京剧' | '昆曲' | '越剧' | '豫剧' | '黄梅戏' | string;
  duration: number;
  description: string;
  coverImage: string;
  roles: string[];
  arias: Aria[];
  createdAt: string;
}

export interface Casting {
  id: string;
  staffId: string;
  staffName: string;
  role: string;
  makeupArtist: string;
  makeupTime: string;
  costumes: string[];
}

export interface BandMember {
  id: string;
  staffId: string;
  staffName: string;
  instrument: string;
  part: string;
}

export interface TechRequirement {
  id: string;
  category: '灯光' | '音响' | '机械' | '布景';
  name: string;
  quantity: number;
  note?: string;
}

export type PerformanceStatus = '待排' | '筹备中' | '已确认' | '演出中' | '已完成' | '已取消';

export interface Performance {
  id: string;
  operaId: string;
  operaName: string;
  startTime: string;
  endTime: string;
  venue: string;
  city: string;
  status: PerformanceStatus;
  tourId?: string;
  castings: Casting[];
  band: BandMember[];
  techRequirements: TechRequirement[];
}

export type RoleType = '生' | '旦' | '净' | '末' | '丑' | '乐师' | '化妆师' | '舞美' | '后勤';
export type StaffStatus = '在职' | '休假' | '借调' | '离职';

export interface Staff {
  id: string;
  name: string;
  roleType: RoleType;
  avatar: string;
  age: number;
  gender: '男' | '女';
  skills: string[];
  status: StaffStatus;
  phone: string;
  bio: string;
  contractEndDate: string;
}

export type CostumeCategory = '戏服' | '盔头' | '道具' | '鞋履' | '配饰';
export type CostumeStatus = '完好' | '需维修' | '借出中' | '已损耗';

export interface Costume {
  id: string;
  name: string;
  category: CostumeCategory;
  subCategory: string;
  size: string;
  status: CostumeStatus;
  imageUrl: string;
  stock: number;
  location: string;
  lastMaintenance: string;
  remark?: string;
}

export interface CityStop {
  id: string;
  city: string;
  venue: string;
  arrivalDate: string;
  departureDate: string;
  hotel: string;
  dining: string;
}

export type TourStatus = '筹备中' | '进行中' | '已完成';

export interface Tour {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  cities: CityStop[];
  status: TourStatus;
}

export type SettlementStatus = '待结算' | '结算中' | '已结算';

export interface TicketRecord {
  id: string;
  performanceId: string;
  performanceName: string;
  channel: string;
  priceTier: string;
  price: number;
  quantitySold: number;
  totalQuantity: number;
  splitRatio: number;
  settlementStatus: SettlementStatus;
}

export interface Transaction {
  id: string;
  tourId: string;
  performanceId?: string;
  type: '收入' | '支出';
  category: string;
  amount: number;
  description: string;
  date: string;
  operator: string;
  meta?: {
    channel?: string;
    priceTier?: string;
    quantity?: number;
    unitPrice?: number;
    splitRatio?: number;
  };
}

export type ReviewSource = '观众' | '媒体' | '内部';

export interface Review {
  id: string;
  performanceId: string;
  performanceName: string;
  source: ReviewSource;
  rating: number;
  content: string;
  author: string;
  date: string;
}

export interface MenuItem {
  key: string;
  label: string;
  icon: string;
  path: string;
}
