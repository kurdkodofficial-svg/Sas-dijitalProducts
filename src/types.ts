export type Language = 'ku' | 'ar' | 'en';

export interface PricePoint {
  date: string;
  price?: number;
  valuationUSD?: number;
  revenueUSD?: number;
  label?: string;
  noteKu?: string;
  noteAr?: string;
  noteEn?: string;
}

export interface DigitalProduct {
  id: string;
  titleKu: string;
  titleAr?: string;
  titleEn: string;
  descriptionKu: string;
  descriptionAr?: string;
  descriptionEn: string;
  category: 
    | 'city-management' 
    | 'financial-systems' 
    | 'management-erp' 
    | 'mobile-apps' 
    | 'websites' 
    | 'desktop-software' 
    | 'software' 
    | 'ebooks' 
    | 'templates' 
    | 'design' 
    | 'ai-assets' 
    | 'audio' 
    | 'courses' 
    | 'other';
  price: number;
  currency: 'USD' | 'IQD' | 'EUR';
  isFree: boolean;
  fileType: string; // e.g. 'ZIP', 'PDF', 'Figma', 'Node.js', 'MP3'
  fileSize: string; // e.g. '45 MB'
  rating: number;
  reviewsCount: number;
  downloadUrl: string; // direct download or cloud drive
  purchaseUrl: string; // external shop/gumroad/buymeacoffee or placeholder checkout
  demoUrl?: string; // live demo or documentation
  imageUrl: string;
  tags: string[];
  features: string[];
  seoKeywords?: string[];
  createdAt: string;
  updatedAt?: string;
  featured?: boolean;
  // CEO & Holding Executive Progress Infographic fields
  progressPercent?: number; // 0 to 100%
  targetDeadline?: string; // target completion date or deadline
  projectStatus?: 'planning' | 'in-progress' | 'testing' | 'completed' | 'live' | 'delayed';
  milestonesTotal?: number;
  milestonesCompleted?: number;
  clientOrHoldingName?: string; // Holding or company name
  // Financial valuation and price history
  priceHistory?: PricePoint[];
  valuationHistory?: PricePoint[];
  // Optional Iraqi local payment methods (FIB, FastPay, QiCard)
  localPayment?: LocalPaymentConfig;
  interactiveTool?: 'partition-calculator';
}

export interface LocalPaymentConfig {
  phone: string;
  priceIQD: number;
  methods: Array<'FIB' | 'FastPay' | 'QiCard'>;
  whatsappPhone?: string;
  noteKu?: string;
  noteAr?: string;
  noteEn?: string;
}

export type CategoryKey = 
  | 'all' 
  | 'city-management' 
  | 'financial-systems' 
  | 'management-erp' 
  | 'mobile-apps' 
  | 'websites' 
  | 'desktop-software' 
  | 'software' 
  | 'ebooks' 
  | 'templates' 
  | 'design' 
  | 'ai-assets';

export type SortOption = 'newest' | 'price-desc' | 'price-asc' | 'rating';

export interface CategoryInfo {
  id: CategoryKey;
  labelKu: string;
  labelAr?: string;
  labelEn: string;
  icon: string;
  descriptionKu?: string;
  descriptionAr?: string;
  descriptionEn?: string;
}

export type SupportedImageModel = 'gemini-3-pro-image-preview' | 'gemini-nano-banana-2.1';

export type AspectRatioType = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';

export type ImageSizeType = '1K' | '2K' | '4K';

export interface GenerateImagePayload {
  prompt: string;
  model: SupportedImageModel;
  aspectRatio: AspectRatioType;
  imageSize: ImageSizeType;
  referenceImageBase64?: string;
}
