import HeroBag from "@/components/shopping-view/HeroBag";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { brandOptionsMap, categoryOptionsMap } from "@/config";
import { getFeatureImages } from "@/store/common-slice";
import { fetchAllFilteredProducts } from "@/store/shop/products-slice";
import ShopingProductTile from "@/components/shopping-view/ShopingProductTile";
import banner from "@/assets/account.jpg";

export default function Home() {
  const dispatch = useDispatch();
  const { productList, isLoading, error } = useSelector(state => state.shopProducts);
  const { featureImageList } = useSelector(state => state.commonFeature);
  const slides = (featureImageList || []).filter(item => item?.image);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    dispatch(getFeatureImages());
    dispatch(fetchAllFilteredProducts({ filterParams: {}, sortParams: "price-asc" }));
  }, [dispatch]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = setInterval(() => setSlide(index => (index + 1) % slides.length), 6500);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-16 pt-4 lg:px-10">
      <section aria-label="Featured collection" className="relative isolate flex min-h-[410px] items-center overflow-hidden rounded-3xl bg-[#421629] px-7 text-white md:min-h-[490px] md:px-[6%]">
        <img key={slides[slide]?.image || banner} src={slides[slide]?.image || banner}
          onError={event => { event.currentTarget.src = banner; }}
          className="store-hero absolute inset-0 -z-20 h-full w-full object-cover object-center" alt="" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#29081a]/95 via-[#351221]/60 to-[#efc9bc]/70" />
        <HeroBag />
        <div className="store-enter relative mt-24 pb-8 sm:mt-0 md:pb-0">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[.26em] text-rose-100">The everyday edit</p>
          <h1 className="font-serif text-5xl leading-[.98] tracking-tight sm:text-7xl lg:text-8xl">
            Your style,<br /><em className="text-rose-100">your way.</em>
          </h1>
          <Link to="/shop/listing" className="group mt-8 inline-flex items-center gap-6 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#52172a] hover:bg-rose-50">
            Shop collection <ArrowRight size={18} className="motion-safe:transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        {slides.length > 1 && <div className="absolute bottom-5 right-5 flex items-center gap-4 rounded-full bg-black/60 px-4 py-2">
          <button aria-label="Previous slide" onClick={() => setSlide((slide + slides.length - 1) % slides.length)}><ChevronLeft size={20} /></button>
          <span className="text-xs tabular-nums">{slide + 1} / {slides.length}</span>
          <button aria-label="Next slide" onClick={() => setSlide((slide + 1) % slides.length)}><ChevronRight size={20} /></button>
          <button aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={16} /> : <Pause size={16} />}
          </button>
        </div>}
      </section>

      <nav aria-label="Shop by category" className="my-6 grid grid-cols-2 gap-3 md:grid-cols-5">
        {Object.entries(categoryOptionsMap).map(([id, label], index) => (
          <Link key={id} to={"/shop/listing?categories=" + id} style={{ animationDelay: index * 70 + "ms" }}
            className="store-enter group relative flex h-24 items-end justify-between overflow-hidden rounded-2xl bg-[#f6efec] p-4 font-serif text-xl text-[#52172a] last:col-span-2 md:h-32 md:last:col-span-1 lg:text-2xl">
            <span className="absolute -right-4 -top-10 h-28 w-28 rounded-full border border-[#e7d6cf] motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-150" />
            {label}<ArrowUpRight className="absolute right-4 top-4" size={18} />
          </Link>
        ))}
      </nav>

      <section className="pt-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="font-serif text-3xl tracking-tight md:text-4xl">Featured products</h2>
          <Link to="/shop/listing" className="flex items-center gap-2 text-sm font-semibold">View all <ArrowRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4">
          {productList.slice(0, 8).map(product => <ShopingProductTile key={product._id} product={product} />)}
          {!productList.length && <p className="col-span-full py-6 text-stone-500">{isLoading ? "Loading products…" : error || "No products available yet."}
            {error && <button className="ml-3 font-semibold text-[#52172a] underline" onClick={() => {
              dispatch(getFeatureImages());
              dispatch(fetchAllFilteredProducts({ filterParams: {}, sortParams: "price-asc" }));
            }}>Retry</button>}
          </p>}
        </div>
      </section>

      <section className="mt-14 border-t pt-8">
        <h2 className="mb-5 font-serif text-3xl">Shop by brand</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(brandOptionsMap).map(([id, label]) => (
            <Link key={id} to={"/shop/listing?brands=" + encodeURIComponent(id)}
              className="rounded-full border px-5 py-2 text-sm hover:border-[#52172a] hover:bg-rose-50">{label}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
