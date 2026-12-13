import { API_ENDPOINTS } from "@/config/endpoints";
import { getData, isFallbackLocale } from "@/lib/helpers/dataFetchHelper";
import { ApiResponse, Category } from "@/types/CommonTypes";
import { getLocale } from "@/lib/utils/localeUtils";
import { getMessage } from "@/lib/utils/messageUtils";
import SubCategories from "../components/Subcategories/Subcategories";
import { notFound } from "next/navigation";

export default async function Page({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const categorySlug = (await params).category;
  const locale = await getLocale();

  const response: ApiResponse<Category> = await getData(
    `${API_ENDPOINTS.CATEGORIES}?populate=subcategories&filters[slug][$eqi]=${encodeURIComponent(categorySlug)}`,
    { locale, allowFallback: true },
  );

  if (!response.data || response.data.length === 0) {
    notFound();
  }

  const [{ name, subtitle, subcategories, slug, locale: categoryLocale }] =
    response.data;
  const isFallback = isFallbackLocale(locale, categoryLocale);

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
            {getMessage(locale, "fallback.categoryNotice")}
          </p>
        )}
      </section>

      <SubCategories categorySlug={slug} subcategories={subcategories} />
    </>
  );
}
