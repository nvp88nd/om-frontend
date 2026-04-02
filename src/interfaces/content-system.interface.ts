export interface Banner {
  id: string;
  image_url: string;
  link?: string;
  position: string;
  status: number;
}

export interface CreateBannerPayload {
  image_url: string;
  link?: string;
  position: string;
  status: number;
}

export interface BannedKeyword {
  keyword: string;
}
