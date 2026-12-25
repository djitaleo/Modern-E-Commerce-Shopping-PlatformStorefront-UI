import React, { useState } from 'react';
import { ArrowRight, ChevronRight, Trophy, ShieldCheck, PackageCheck, Headphones } from 'lucide-react';
import heroLivingImg from '../assets/images/furniro_hero_living_1798156517423.jpg';
import rangeElectronicsImg from '../assets/images/furniro_range_electronics_1798156517545.jpg';
import rangeHomeImg from '../assets/images/furniro_range_home_1798156518186.jpg';
import rangeAccessoriesImg from '../assets/images/furniro_range_accessories_1798156518528.jpg';
import roomInspirationImg from '../assets/images/furniro_room_inspiration_1798156518969.jpg';
import shopBannerImg from '../assets/images/furniro_shop_banner_1798156519178.jpg';
import { useShop } from '../context/ShopContext';

export const FurniroHero: React.FC = () => {
  const { setActiveTab, updateFilter } = useShop();

  const handleBuyNow = () => {
    updateFilter('category', 'All Products');
    setActiveTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="relative w-full min-h-[540px] lg:min-h-[640px] flex items-center overflow-hidden bg-[#F9F1E7]">
      <img
        src={heroLivingImg}
        alt="Sunlit modern interior featuring curated living pieces"
        className="absolute inset-0 w-full h-full object-cover object-left"
      />
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 flex justify-end">
        <div className="w-full max-w-[560px] bg-[#FFF3E3] rounded-[10px] px-8 py-10 sm:px-10 sm:py-12 shadow-sm">
          <p className="text-sm font-semibold tracking-[0.18em] uppercase text-[#333333] mb-2">
            New Arrival
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold leading-[1.15] text-[#B88E2F] mb-4">
            Discover Our
            <br />
            New Collection
          </h1>
          <p className="text-sm sm:text-base font-medium leading-relaxed text-[#333333] mb-8 max-w-md">
            Thoughtfully curated electronics, modern home goods, and everyday accessories designed for effortless living.
          </p>
          <button
            onClick={handleBuyNow}
            className="inline-flex items-center justify-center px-12 py-4 bg-[#B88E2F] hover:bg-[#9F7A26] text-white text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Buy Now
          </button>
        </div>
      </div>
    </section>
  );
};

const RANGE_ITEMS = [
  {
    name: 'Electronics',
    category: 'Electronics',
    image: rangeElectronicsImg,
    alt: 'Minimalist matte gold headphones and smartwatch on travertine',
  },
  {
    name: 'Home',
    category: 'Home',
    image: rangeHomeImg,
    alt: 'Warm oak dining chair and cream ceramic vase in sunlit room',
  },
  {
    name: 'Accessories',
    category: 'Accessories',
    image: rangeAccessoriesImg,
    alt: 'Leather weekender bag, tumbler, and sunglasses on pale oak table',
  },
];

export const BrowseTheRange: React.FC = () => {
  const { setActiveTab, updateFilter } = useShop();

  const handleSelectRange = (category: string) => {
    updateFilter('category', category);
    setActiveTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="text-center max-w-xl mx-auto mb-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#333333] mb-2">
          Browse The Range
        </h2>
        <p className="text-sm sm:text-base text-[#666666]">
          Explore signature categories curated from trusted global sellers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8">
        {RANGE_ITEMS.map(item => (
          <button
            key={item.name}
            onClick={() => handleSelectRange(item.category)}
            className="group text-center cursor-pointer focus:outline-hidden"
          >
            <div className="aspect-[3/4] w-full overflow-hidden rounded-[10px] bg-[#F4F5F7] mb-5">
              <img
                src={item.image}
                alt={item.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <span className="text-lg sm:text-xl font-semibold text-[#333333] group-hover:text-[#B88E2F] transition-colors">
              {item.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};

const INSPIRATION_SLIDES = [
  {
    index: '01',
    category: 'Home',
    title: 'Inner Peace',
    image: roomInspirationImg,
    alt: 'Minimalist sunlit bedroom with oak bed and warm linen bedding',
  },
  {
    index: '02',
    category: 'Home',
    title: 'Warm Dining',
    image: rangeHomeImg,
    alt: 'Scandinavian oak dining table and chair corner',
  },
  {
    index: '03',
    category: 'Electronics',
    title: 'Calm Studio',
    image: rangeElectronicsImg,
    alt: 'Champagne audio headphones and smartwatch styled on stone',
  },
];

export const RoomInspiration: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { setActiveTab, updateFilter } = useShop();

  const nextSlide = () => setActiveIndex(prev => (prev + 1) % INSPIRATION_SLIDES.length);
  const current = INSPIRATION_SLIDES[activeIndex];
  const secondary = INSPIRATION_SLIDES[(activeIndex + 1) % INSPIRATION_SLIDES.length];
  const tertiary = INSPIRATION_SLIDES[(activeIndex + 2) % INSPIRATION_SLIDES.length];

  const handleExplore = (category: string) => {
    updateFilter('category', category);
    setActiveTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="bg-[#FCF8F3] py-14 sm:py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left editorial copy */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-3xl sm:text-[40px] font-bold leading-[1.2] text-[#3A3A3A]">
              50+ Beautiful setups inspiration
            </h2>
            <p className="text-sm sm:text-base text-[#616161] leading-relaxed">
              Explore curated pairings of technology, home objects, and everyday essentials designed to elevate your space.
            </p>
            <div className="pt-2">
              <button
                onClick={() => handleExplore('All Products')}
                className="px-9 py-3.5 bg-[#B88E2F] hover:bg-[#9F7A26] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Explore More
              </button>
            </div>
          </div>

          {/* Right carousel */}
          <div className="lg:col-span-8 relative">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
              {/* Featured active slide */}
              <div className="sm:col-span-7 relative h-[420px] sm:h-[480px] overflow-hidden bg-[#F4F5F7]">
                <img
                  src={current.image}
                  alt={current.alt}
                  className="w-full h-full object-cover transition-all duration-500"
                />
                <div className="absolute bottom-6 left-6 flex items-end">
                  <div className="bg-white/90 backdrop-blur-xs px-7 py-6">
                    <p className="text-xs font-medium text-[#616161] flex items-center gap-2 mb-1">
                      <span>{current.index}</span>
                      <span className="inline-block w-6 h-px bg-[#616161]" />
                      <span>{current.category}</span>
                    </p>
                    <h3 className="text-xl sm:text-2xl font-semibold text-[#3A3A3A]">
                      {current.title}
                    </h3>
                  </div>
                  <button
                    onClick={() => handleExplore(current.category)}
                    aria-label={`Explore ${current.title}`}
                    className="w-12 h-12 bg-[#B88E2F] hover:bg-[#9F7A26] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Next preview + controls */}
              <div className="sm:col-span-5 flex flex-col gap-6">
                <div className="grid grid-cols-12 gap-4 h-[330px] sm:h-[380px]">
                  <button
                    onClick={nextSlide}
                    className="col-span-9 h-full overflow-hidden bg-[#F4F5F7] cursor-pointer focus:outline-hidden"
                    aria-label={`View ${secondary.title}`}
                  >
                    <img
                      src={secondary.image}
                      alt={secondary.alt}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </button>
                  <button
                    onClick={() => setActiveIndex((activeIndex + 2) % INSPIRATION_SLIDES.length)}
                    className="col-span-3 h-full overflow-hidden bg-[#F4F5F7] cursor-pointer focus:outline-hidden"
                    aria-label={`View ${tertiary.title}`}
                  >
                    <img
                      src={tertiary.image}
                      alt={tertiary.alt}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </button>
                </div>

                {/* Pagination dots */}
                <div className="flex items-center gap-3">
                  {INSPIRATION_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.index}
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                        activeIndex === idx ? 'border border-[#B88E2F]' : 'border border-transparent'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full transition-colors ${
                          activeIndex === idx ? 'bg-[#B88E2F]' : 'bg-[#D8D8D8] hover:bg-[#B88E2F]/50'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating Next Arrow */}
            <button
              onClick={nextSlide}
              aria-label="Next inspiration slide"
              className="hidden sm:flex absolute right-2 top-[42%] -translate-y-1/2 w-12 h-12 rounded-full bg-white text-[#B88E2F] shadow-md hover:bg-[#B88E2F] hover:text-white items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export const FurniroTrustStrip: React.FC = () => {
  const features = [
    {
      icon: Trophy,
      title: 'High Quality',
      subtitle: 'Crafted from top materials',
    },
    {
      icon: ShieldCheck,
      title: 'Warranty Protection',
      subtitle: 'Over 2 years coverage',
    },
    {
      icon: PackageCheck,
      title: 'Free Shipping',
      subtitle: 'Orders over $50',
    },
    {
      icon: Headphones,
      title: '24 / 7 Support',
      subtitle: 'Dedicated customer care',
    },
  ];

  return (
    <section className="w-full bg-[#FAF3EA] py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {features.map(({ icon: Icon, title, subtitle }) => (
            <div key={title} className="flex items-center gap-3.5">
              <Icon className="w-12 h-12 text-[#242424] shrink-0" strokeWidth={1.4} />
              <div>
                <h3 className="text-lg font-semibold text-[#242424] leading-snug">{title}</h3>
                <p className="text-sm font-medium text-[#898989]">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

interface FurniroPageBannerProps {
  title: string;
  subtitle?: string;
}

export const FurniroPageBanner: React.FC<FurniroPageBannerProps> = ({ title, subtitle }) => {
  const { setActiveTab } = useShop();

  return (
    <section className="relative w-full h-[220px] sm:h-[260px] flex items-center justify-center overflow-hidden bg-[#F9F1E7]">
      <img
        src={shopBannerImg}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-85"
      />
      <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]" />
      <div className="relative z-10 text-center px-4">
        <h1 className="text-3xl sm:text-5xl font-medium text-[#000000] tracking-tight mb-2">
          {title}
        </h1>
        <div className="flex items-center justify-center gap-2 text-sm text-[#000000]">
          <button
            onClick={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-medium hover:text-[#B88E2F] transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-4 h-4" />
          <span className="font-light text-[#333333]">{title}</span>
        </div>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#3A3A3A] mt-2 max-w-md mx-auto">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
};
