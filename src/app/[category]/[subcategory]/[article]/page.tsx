import { API_ENDPOINTS } from "@/config/endpoints";
import { getData } from "@/lib/helpers/dataFetchHelper";
import { getImageUrl, getFileUrl } from "@/lib/utils/imageUtils";
import {
  ApiResponse,
  Article,
  Category,
  SubcategoryType,
} from "@/types/CommonTypes";
import { getLocale } from "@/lib/utils/localeUtils";
import { getMessage } from "@/lib/utils/messageUtils";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import DownloadPDF from "@/app/components/DownloadPDF/DownloadPDF";

export default async function Page({
  params,
}: {
  params: Promise<{ article: string; category: string; subcategory: string }>;
}) {
  const { article, category, subcategory } = await params;
  const locale = await getLocale();

  const [response, categoryResponse, subcategoryResponse] = await Promise.all([
    getData(
      `${API_ENDPOINTS.ARTICLES}?filters[slug][$eq]=${article}&populate=pdf&populate=thumbnailImage`,
      { locale, allowFallback: false },
    ) as Promise<ApiResponse<Article>>,
    getData(
      `${API_ENDPOINTS.CATEGORIES}?filters[slug][$eqi]=${encodeURIComponent(category)}`,
      { locale },
    ) as Promise<ApiResponse<Category>>,
    getData(
      `${API_ENDPOINTS.SUBCATEGORIES}?filters[slug][$eqi]=${encodeURIComponent(subcategory)}`,
      { locale },
    ) as Promise<ApiResponse<SubcategoryType>>,
  ]);

  // If no article found, show 404
  if (!response.data || response.data.length === 0) {
    notFound();
  }

  const [{ title, publishedAt, description, thumbnailImage, pdf }] =
    response.data;
  const categoryName = categoryResponse?.data?.[0]?.name || category;
  const subcategoryName = subcategoryResponse?.data?.[0]?.name || subcategory;

  const publishedDate = publishedAt
    ? new Date(publishedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "No date available";

  return (
    <section className=" bg-gradient-to-b from-blue-100 to-white">
      <div className="container mx-auto py-10 pb-16 px-[24px] xl:px-[220px] flex flex-col items-start h-auto ">
        {/* Breadcrumbs Section */}
        <nav aria-label="Breadcrumb" className="text-sm text-gray-600 mb-4">
          <ul className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/categories" className="hover:text-blue-600">
                {getMessage(locale, "footer.categories")}
              </Link>
            </li>
            <li aria-hidden="true" className="text-lg">
              {">"}
            </li>
            <li>
              <Link href={`/${category}`} className="hover:text-blue-600">
                {categoryName}
              </Link>
            </li>
            <li aria-hidden="true" className="text-lg">
              {">"}
            </li>
            <li>
              <Link
                href={`/${category}/${subcategory}`}
                className="hover:text-blue-600"
              >
                {subcategoryName}
              </Link>
            </li>
            <li aria-hidden="true" className="text-lg">
              {">"}
            </li>
            <li className="text-gray-800 font-semibold">{title}</li>
          </ul>
        </nav>

        {/* Article Header Section */}
        <h1 className="text-4xl font-bold text-gray-800 mb-4 text-left">
          {title}
        </h1>
        <div className="flex flex-wrap justify-between items-center w-full mb-4">
          <p className="text-lg text-gray-600 max-w-2xl text-left">
            {publishedDate} | by Dr. Asanka Nugaliyadde
          </p>

          {/* <div className="flex items-center gap-4">
            <p className="text-lg text-gray-600 max-w-2xl  text-left">
              Select Language
            </p>
            <button
              className=" flex items-center gap-2 text-white text-lg px-3 py-1 rounded-md shadow hover:brightness-110 transition"
              style={{ backgroundColor: "#2F7CC4" }}
            >
              English
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-6"
              >
                <path
                  fillRule="evenodd"
                  d="M12.53 16.28a.75.75 0 0 1-1.06 0l-7.5-7.5a.75.75 0 0 1 1.06-1.06L12 14.69l6.97-6.97a.75.75 0 1 1 1.06 1.06l-7.5 7.5Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div> */}
        </div>

        <div className="w-full">
          <Image
            src={getImageUrl(thumbnailImage?.url)}
            alt="Doctor providing medical advice"
            width={550}
            height={550}
            className="w-full h-[300px] object-cover rounded-lg shadow-md mb-4"
            priority
          />
        </div>

        <p className="text-lg text-gray-600 mb-4 text-left">{description}</p>

        <section className="flex flex-col items-center justify-center w-full min-h-[250px] bg-gradient-to-r from-blue-100 to-blue-200 rounded-xl p-4 md:p-12 shadow-lg my-8">
          <h1 className="text-2xl md:text-3xl font-bold text-[#484848] mb-4 text-center">
            {getMessage(locale, "article.viewFullArticle")}
          </h1>

          <div className="flex justify-center">
            <div className="from-blue-100 to-blue-200 backdrop-blur-sm rounded-lg p-6 w-full max-w-lg">
              <DownloadPDF
                pdfName={pdf?.name}
                pdfUrl={getFileUrl(pdf?.url)}
                locale={locale}
              />
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
