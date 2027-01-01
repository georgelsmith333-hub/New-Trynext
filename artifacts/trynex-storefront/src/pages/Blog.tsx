import { GeneralOnly, PageIntro } from "@/themes/PageIntro";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Search, Calendar, Clock, ArrowRight, BookOpen, Star, Eye, TrendingUp, Flame } from "lucide-react";
import { motion } from "framer-motion";
import { getApiUrl } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { BlogCardSkeleton } from "@/components/ui/skeleton";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { TopPostsWidget } from "@/components/blog/TopPostsWidget";
import { EDITORIAL_GUIDES, isReplacedPost } from "@/content/editorialGuides";

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  imageUrl?: string;
  author: string;
  category: string;
  tags: string[];
  published: boolean;
  featured: boolean;
  readingTime: number;
  viewCount: number;
  trending: boolean;
  createdAt: string;
}

function useBlogCategories() {
  return useQuery<{ categories: string[]; counts: Record<string, number> }>({
    queryKey: ["/api/blog/categories"],
    queryFn: async () => {
      const res = await fetch(getApiUrl("/api/blog/categories"));
      if (!res.ok) throw new Error("Failed to load categories");
      return res.json();
    },
    staleTime: 5 * 60_000,
    placeholderData: { categories: ["General", "Fashion", "Tips", "News", "Lifestyle"], counts: {} },
  });
}


function useBlogPosts(category: string, sortBy: "newest" | "views") {
  return useQuery<{ posts: BlogPost[] }>({
    queryKey: ["/api/blog", category, sortBy],
    queryFn: async () => {
      const params = new URLSearchParams({ published: "true", limit: "50" });
      if (category !== "All") params.set("category", category);
      if (sortBy === "views") params.set("sort", "views");
      const url = getApiUrl(`/api/blog?${params.toString()}`);
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load posts");
      return res.json();
    },
    staleTime: 60_000,
  });
}

function HeroPost({ post }: { post: BlogPost }) {
  return (
    <Link href={`/blog/${post.slug}`} className="block group">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden mb-12 cursor-pointer"
        style={{ boxShadow: "0 12px 60px rgba(0,0,0,0.12)" }}
      >
        <div className="aspect-[21/9] sm:aspect-[16/7] relative">
          {post.imageUrl ? (
            <img
              src={post.imageUrl}
              alt={post.title}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={e => { const el = e.currentTarget; el.style.display = "none"; const p = el.parentElement; if (p) { p.style.background = "linear-gradient(135deg,#1a1a2e,#0f3460)"; } }}
            />
          ) : (
            <div className="w-full h-full" style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)" }} />
          )}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.3) 50%, transparent 100%)" }} />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider text-white"
              style={{ background: "var(--color-primary, #E85D04)" }}>
              <Star className="w-3 h-3 fill-white" /> Featured
            </span>
            {post.trending && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider text-white"
                style={{ background: "rgba(239,68,68,0.85)", backdropFilter: "blur(8px)" }}>
                <Flame className="w-3 h-3" /> Trending
              </span>
            )}
            {post.category && (
              <span className="px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider text-white/90"
                style={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)" }}>
                {post.category}
              </span>
            )}
          </div>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display tracking-tighter leading-tight text-white mb-3 max-w-3xl group-hover:opacity-90 transition-opacity">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="text-white/70 text-sm sm:text-base max-w-2xl mb-5 leading-relaxed line-clamp-2">
              {post.excerpt}
            </p>
          )}
          <div className="flex items-center gap-4 text-white/60 text-xs font-medium">
            <span className="font-semibold text-white/80">{post.author}</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.createdAt).toLocaleDateString("en-BD", { dateStyle: "medium" })}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {post.readingTime} min read
            </span>
            {post.viewCount > 0 && (
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" />
                {post.viewCount.toLocaleString()} views
              </span>
            )}
            <span className="hidden sm:flex items-center gap-1.5 ml-auto text-white/80 font-bold group-hover:gap-2.5 transition-all">
              Read Article <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

function PostCard({ post, idx }: { post: BlogPost; idx: number }) {
  return (
    <motion.div
      initial={{ y: 30 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: idx * 0.07 }}
    >
      <Link href={`/blog/${post.slug}`} className="block group h-full">
        <div className="rounded-3xl overflow-hidden transition-all duration-300 hover:-translate-y-2 bg-white h-full flex flex-col"
          style={{ border: "1px solid #e5e7eb", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
          <div className="aspect-video overflow-hidden flex-shrink-0">
            {post.imageUrl ? (
              <img
                src={post.imageUrl}
                alt={post.title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                onError={e => { const el = e.currentTarget; el.style.display = "none"; const p = el.parentElement; if (p) { p.style.background = "linear-gradient(135deg,#f9fafb,#f3f4f6)"; p.style.display = "flex"; p.style.alignItems = "center"; p.style.justifyContent = "center"; } }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)" }}>
                <BookOpen className="w-10 h-10 text-gray-200" />
              </div>
            )}
          </div>
          <div className="p-6 flex flex-col flex-1">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {post.category && (
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider"
                  style={{ background: "rgba(232,93,4,0.08)", color: "var(--color-primary, #E85D04)" }}>
                  {post.category}
                </span>
              )}
              {post.featured && (
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-black text-amber-600 bg-amber-50 border border-amber-100">
                  ★ Featured
                </span>
              )}
              {post.trending && (
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black text-red-600 bg-red-50 border border-red-100">
                  <Flame className="w-3 h-3" /> Trending
                </span>
              )}
            </div>
            <h3 className="font-black text-lg leading-tight mb-2 group-hover:text-orange-600 transition-colors line-clamp-2 text-gray-900 flex-1">
              {post.title}
            </h3>
            {post.excerpt && (
              <p className="text-sm text-gray-400 line-clamp-2 mb-4 leading-relaxed">{post.excerpt}</p>
            )}
            <div className="flex items-center justify-between mt-auto pt-2">
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(post.createdAt).toLocaleDateString("en-BD", { dateStyle: "medium" })}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readingTime} min
                </span>
                {post.viewCount > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    {post.viewCount.toLocaleString()}
                  </span>
                )}
              </div>
              <span className="flex items-center gap-1 text-xs font-bold text-orange-500 group-hover:gap-2 transition-all">
                Read <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}


export default function Blog() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "views">("newest");
  const { data, isLoading, isError } = useBlogPosts(activeCategory, sortBy);
  const { data: categoriesData } = useBlogCategories();
  const CATEGORIES = ["All", ...(categoriesData?.categories ?? ["General", "Fashion", "Tips", "News", "Lifestyle"])];
  const categoryCounts = categoriesData?.counts ?? {};

  const hasCount = Object.keys(categoryCounts).length > 0;

  useEffect(() => {
    if (hasCount && activeCategory !== "All" && (categoryCounts[activeCategory] ?? 0) === 0) {
      setActiveCategory("All");
    }
  }, [hasCount, activeCategory, categoryCounts]);

  const posts = (data?.posts ?? []).filter(p => !isReplacedPost(p.slug));

  const guideTopics = ["All", ...new Set(EDITORIAL_GUIDES.map(guide => guide.category))];
  const [guideTopic, setGuideTopic] = useState("All");
  const [showAllGuides, setShowAllGuides] = useState(false);
  const matchingGuides = EDITORIAL_GUIDES.filter(guide => {
    if (guideTopic !== "All" && guide.category !== guideTopic) return false;
    const q = search.trim().toLowerCase();
    return !q || `${guide.title} ${guide.excerpt}`.toLowerCase().includes(q);
  });
  const visibleGuides = showAllGuides || search || guideTopic !== "All" ? matchingGuides : matchingGuides.slice(0, 7);

  const filtered = posts.filter(p => {
    if (!search) return true;
    const q = search.toLowerCase();
    return p.title.toLowerCase().includes(q) || p.excerpt?.toLowerCase().includes(q);
  });

  const featuredPost = sortBy === "newest"
    ? (filtered.find(p => p.featured) ?? (filtered.length > 0 ? filtered[0] : null))
    : (filtered.length > 0 ? filtered[0] : null);
  const gridPosts = featuredPost ? filtered.filter(p => p.id !== featuredPost.id) : [];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SEOHead
        title="Trynext Blog | Custom Gift & Design Guides in Bangladesh"
        description="Practical guides to reunion T-shirts, bulk orders, hoodie fabric, DTF printing, photo design and custom gifts in Bangladesh, in English and Bangla."
        canonical="/blog"
        keywords="trynext blog, custom mug design Bangladesh, personalized gift ideas, custom drinkware Bangladesh, photo mug guide"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            "name": "Trynext Lifestyle Blog",
            "description": "Practical custom gift, mug design and drinkware guides from Trynext Lifestyle in Bangladesh.",
            "publisher": { "@type": "Organization", "name": "Trynext Lifestyle" },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://trynext.shop/" },
              { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://trynext.shop/blog" },
            ],
          },
        ]}
      />
      <Navbar />

      <main className="flex-1 pt-header pb-24">
        <PageIntro stage="read" title="Trynext Magazine" text="Reunion planning, fabric, design and gift guides for Bangladesh, in English and বাংলা." />
        <div className="container-wide mx-auto px-4 sm:px-6 lg:px-8">

          <GeneralOnly><motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center pt-6 pb-4 sm:py-16 mb-4 sm:mb-8"
          >
            <div className="hidden sm:inline-flex w-16 h-16 rounded-2xl items-center justify-center mb-6"
              style={{ background: "rgba(232,93,4,0.08)", border: "1px solid rgba(232,93,4,0.15)" }}>
              <BookOpen className="w-7 h-7 text-orange-500" />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-orange-500 mb-2 sm:mb-3">Stories & Updates</p>
            <h1 className="text-3xl sm:text-6xl font-black font-display tracking-tighter mb-2 sm:mb-4 text-gray-900">Trynext Magazine</h1>
            <p className="text-gray-400 text-sm sm:text-lg max-w-md mx-auto">
              Reunion planning, fabric, design and gift guides for Bangladesh, in English and বাংলা.
            </p>
          </motion.div></GeneralOnly>

          <section className="mb-14" aria-labelledby="editorial-guides-heading">
            <h2 id="editorial-guides-heading" className="text-2xl font-black tracking-tight text-gray-900 sm:text-3xl">Guides for planning and ordering</h2>
            <div className="relative mt-5 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search guides and articles"
                aria-label="Search guides and articles"
                className="w-full pl-11 pr-4 py-3 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-400 bg-white text-gray-900 placeholder:text-gray-400"
                style={{ border: "1px solid #e5e7eb" }}
              />
            </div>
            <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" style={{ scrollbarWidth: "none" }} role="group" aria-label="Guide topics">
              {guideTopics.map(topic => (
                <button key={topic} type="button" aria-pressed={guideTopic === topic} onClick={() => setGuideTopic(topic)}
                  className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold transition-colors ${guideTopic === topic ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-700 hover:bg-orange-50 hover:text-orange-700"}`}>
                  {topic}
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {visibleGuides.map((guide, idx) => {
                const lead = idx === 0 && guideTopic === "All" && !search;
                return (
                  <Link key={guide.slug} href={`/blog/${guide.slug}`} className={`storefront-motion-target bento-card group block ${lead ? "sm:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-2 lg:items-center lg:gap-8" : ""}`}>
                    {guide.cover && (
                      <div className="overflow-hidden rounded-3xl bg-orange-50">
                        <img src={guide.cover} alt="" width={640} height={400} loading={idx < 2 ? "eager" : "lazy"} decoding="async" className="bento-photo aspect-[16/10] w-full object-cover mix-blend-multiply" />
                      </div>
                    )}
                    <div className="mt-4">
                      <p className="text-xs font-bold text-orange-700">{guide.category}</p>
                      <h3 className={`mt-1 font-black leading-snug text-gray-900 group-hover:text-orange-700 ${lead ? "text-2xl sm:text-4xl" : "text-lg"}`}>{guide.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-gray-600">{guide.excerpt}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
            {visibleGuides.length === 0 && <p className="mt-6 text-sm text-gray-600">No guide matches that search. Try a shorter word.</p>}
            {visibleGuides.length < matchingGuides.length && (
              <button type="button" onClick={() => setShowAllGuides(true)} className="mt-9 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-gray-900 px-6 text-sm font-bold text-white hover:bg-gray-800">
                Show all {matchingGuides.length} guides <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </section>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-10 items-start sm:items-center">
            <div className="flex gap-2 flex-wrap items-center">
              {CATEGORIES.map(cat => {
                const count = categoryCounts[cat] ?? 0;
                const isEmpty = hasCount && cat !== "All" && count === 0;
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => { if (!isEmpty) { setActiveCategory(cat); setSearch(""); } }}
                    disabled={isEmpty}
                    className={`min-h-10 px-3.5 rounded-lg text-xs font-bold transition-all ${isActive ? "text-white" : isEmpty ? "text-gray-300 bg-white cursor-not-allowed" : "text-gray-500 hover:text-gray-700 bg-white"}`}
                    style={isActive ? { background: "var(--color-primary, #E85D04)" } : { border: `1px solid ${isEmpty ? "#f0f0f0" : "#e5e7eb"}` }}
                    title={isEmpty ? `${cat} — no posts` : undefined}
                  >
                    {cat}
                    {hasCount && (
                      <span className={`ml-1.5 text-[10px] font-black tabular-nums ${isActive ? "text-white/80" : isEmpty ? "text-gray-300" : "text-gray-400"}`}>
                        ({count})
                      </span>
                    )}
                  </button>
                );
              })}
              <div className="w-px h-5 bg-gray-200 hidden sm:block" />
              <button
                onClick={() => setSortBy(sortBy === "views" ? "newest" : "views")}
                className={`flex items-center gap-1.5 px-3 min-h-10 rounded-lg text-xs font-bold transition-all ${sortBy === "views" ? "text-white" : "text-gray-500 hover:text-gray-700 bg-white"}`}
                style={sortBy === "views" ? { background: "linear-gradient(135deg,#E85D04,#FB8500)" } : { border: "1px solid #e5e7eb" }}
                title="Sort by most popular"
              >
                {sortBy === "views" ? <Flame className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                {sortBy === "views" ? "Most Popular" : "Newest"}
              </button>
            </div>
          </div>

          <TopPostsWidget />

          {isLoading ? (
            <div aria-label="Loading blog posts" aria-busy="true">
              <div className="rounded-3xl overflow-hidden animate-pulse mb-12 aspect-[21/9] sm:aspect-[16/7] bg-gray-100" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => <BlogCardSkeleton key={i} />)}
              </div>
            </div>
          ) : isError ? (
            <div className="text-center py-20">
              <BookOpen className="w-14 h-14 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500 text-xl font-black mb-2">Could not load posts</p>
              <p className="text-gray-400 text-sm">Please check your connection and try refreshing the page.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen className="w-14 h-14 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500 text-xl font-black mb-2">
                {posts.length === 0 ? "No Posts Yet" : "No matching articles"}
              </p>
              <p className="text-gray-400 text-sm">
                {posts.length === 0
                  ? "Check back soon for style tips and brand updates."
                  : "Try a different category or search term."}
              </p>
            </div>
          ) : (
            <ErrorBoundary section="blog posts">
              <>
                {featuredPost && <HeroPost post={featuredPost} />}

                {gridPosts.length > 0 && (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <h2 className="text-xl font-black font-display tracking-tight text-gray-900 flex items-center gap-2">
                        {sortBy === "views" ? (
                          <><Flame className="w-5 h-5 text-red-500" /> Most Popular</>
                        ) : activeCategory === "All" ? "Latest Articles" : activeCategory}
                      </h2>
                      <div className="flex-1 h-px bg-gray-100" />
                      <span className="text-sm text-gray-400 font-medium">{gridPosts.length} articles</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {gridPosts.map((post, idx) => (
                        <PostCard key={post.id} post={post} idx={idx} />
                      ))}
                    </div>
                  </>
                )}
              </>
            </ErrorBoundary>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
