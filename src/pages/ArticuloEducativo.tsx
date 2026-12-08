import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
import { ARTICLES, getArticle, type Article } from "@/lib/articles";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

export function ArticuloEducativo({ slug }: { slug: string }) {
  const article = getArticle(slug);

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center p-8">
          <h1 className="text-3xl font-bold mb-4">Artículo no encontrado</h1>
          <p className="text-muted-foreground mb-6">El artículo solicitado no existe.</p>
          <Link to="/aprender">
            <Button variant="outline">Volver a Aprender</Button>
          </Link>
        </div>
      </div>
    );
  }

  const baseUrl = "https://capfinanzas.com";
  const articleUrl = `${baseUrl}/aprender/articulos/${article.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    image: `${baseUrl}/og-article-${article.slug}.png`,
    datePublished: article.publishedAt,
    author: {
      "@type": "Organization",
      name: "Cap Finanzas",
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Cap Finanzas",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": articleUrl,
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Aprender",
        item: `${baseUrl}/aprender`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: articleUrl,
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{article.title} | Cap Finanzas</title>
        <meta name="description" content={article.description} />
        <link rel="canonical" href={articleUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={article.description} />
        <meta property="og:url" content={articleUrl} />
        <meta property="og:image" content={`${baseUrl}/og-article-${article.slug}.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={article.title} />
        <meta name="twitter:description" content={article.description} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <article className="min-h-screen bg-background">
        <nav className="border-b bg-card" aria-label="Breadcrumb">
          <div className="container mx-auto px-4 py-3">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Inicio</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/aprender">Aprender</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{article.title}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </nav>

        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <header className="mb-10">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-4">
              {article.title}
            </h1>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {new Date(article.publishedAt).toLocaleDateString("es-ES", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {article.readingMinutes} min de lectura
              </span>
            </div>
          </header>

          <div className="prose prose-lg max-w-none dark:prose-invert mb-12">
            <p className="lead text-muted-foreground/80">{article.intro}</p>

            {article.sections.map((section, idx) => (
              <section key={idx} className="my-10">
                <h2 className="text-2xl font-bold mb-4 text-foreground">{section.heading}</h2>
                <div className="prose prose-base dark:prose-invert max-w-none">
                  {section.body.split("\n\n").map((para, pi) => (
                    <p key={pi}>{para}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {article.related && article.related.length > 0 && (
            <div className="border-t pt-8">
              <h3 className="text-lg font-semibold mb-4">Artículos relacionados</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {article.related.map((relatedSlug) => {
                  const related = getArticle(relatedSlug);
                  if (!related) return null;
                  return (
                    <Link
                      key={related.slug}
                      to={`/aprender/articulos/${related.slug}`}
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <h4 className="font-semibold mb-1">{related.title}</h4>
                      <p className="text-sm text-muted-foreground">{related.description}</p>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-12 pt-8 border-t">
            <Link to="/aprender" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
              <ArrowLeft className="h-4 w-4" />
              Volver a Aprender
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}