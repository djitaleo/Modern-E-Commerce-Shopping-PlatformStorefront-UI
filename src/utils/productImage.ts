import phoneCaseImg from '../assets/images/product_phone_case_1798156721976.jpg';
import cottonTshirtImg from '../assets/images/product_cotton_tshirt_1798156721790.jpg';

const LOCAL_PRODUCT_ASSETS: Record<string, string> = {
  'asset:phone-case': phoneCaseImg,
  'asset:cotton-tshirt': cottonTshirtImg,
};

export function resolveProductImage(imageUrl?: string): string {
  if (!imageUrl) return '';
  return LOCAL_PRODUCT_ASSETS[imageUrl] || imageUrl;
}
