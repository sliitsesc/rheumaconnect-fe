import ArticleCard from "@/app/components/Articles/ArticleCard";
import { API_ENDPOINTS } from "@/config/endpoints";
import { getData, isFallbackLocale } from "@/lib/helpers/dataFetchHelper";
import { ApiResponse, SubcategoryType } from "@/types/CommonTypes";
import { getLocale } from "@/lib/utils/localeUtils";
import { getMessage } from "@/lib/utils/messageUtils";
import { notFound } from "next/navigation";

export default async function Page({
  params,
}: {
  params: Promise<{ category: string; subcategory: string }>;
}) {
  const { category, subcategory } = await params;
  const locale = await getLocale();

  const response: ApiResponse<SubcategoryType> = await getData(
    `${API_ENDPOINTS.SUBCATEGORIES}?filters[slug][$eqi]=${encodeURIComponent(subcategory)}&populate=articles&populate=articles.thumbnailImage`,
    { locale, allowFallback: true },
  );

  if (!response.data || response.data.length === 0) {
    notFound();
  }

  const [{ name, subtitle, articles, locale: subcategoryLocale }] =
    response.data;
  const isFallback = isFallbackLocale(locale, subcategoryLocale);

  return (
    <>
      <section className="flex flex-col items-center justify-center h-[400px] bg-gradient-to-r from-blue-100 to-white text-center px-4">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">{name}</h1>
        <p className="text-lg text-gray-600 max-w-2xl">{subtitle}</p>
        {isFallback && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-blue-800"
          >
            {getMessage(locale, "fallback.subcategoryNotice")}
          </p>
        )}
      </section>

      <section className="container mx-auto px-[24px] xl:px-[220px] my-24 gap-4 grid md:grid-cols-2">
        {articles?.map((article, index) => {
          return (
            <ArticleCard
              key={index}
              title={article?.title}
              description={article?.description}
              slug={article?.slug}
              categorySlug={category}
              subcategorySlug={subcategory}
              thumbnailImage={article?.thumbnailImage}
            />
          );
        })}
      </section>
    </>
  );
}
