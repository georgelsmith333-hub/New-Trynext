import { useParams } from "wouter";
import { getEditorialGuide } from "@/content/editorialGuides";
import EditorialGuide from "./EditorialGuide";
import BlogPost from "./BlogPost";

/** Articles kept in the source win over a database post with the same address. */
export default function BlogArticle() {
  const { slug } = useParams<{ slug: string }>();
  return getEditorialGuide(slug) ? <EditorialGuide key={slug} slug={slug!} /> : <BlogPost />;
}
