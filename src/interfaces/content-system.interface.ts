export interface Banner {
  id: string;
  title: string;
  image_url: string;
  link_url?: string;
  position: string;
  priority: number;
  is_active: boolean;
  start_date?: string;
  end_date?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBannerPayload {
  title: string;
  image_url: string;
  link_url?: string;
  position: string;
  priority?: number;
  is_active?: boolean;
  start_date?: string;
  end_date?: string;
}

export interface BannedKeyword {
  keyword: string;
  createdAt: string;
}
