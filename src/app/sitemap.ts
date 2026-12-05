import { MetadataRoute } from "next";
import { PORTFOLIO_DATA } from "@/data";
import { SERVICES_DATA } from "@/data/servicesData";
import { BLOG_POSTS } from "@/data/blogData";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aradhy-jain-portfolio.vercel.app";

  const blogPosts = Object.values(BLOG_POSTS);
  const latestBlogUpdatedAt = blogPosts.reduce<string | undefined>((latest, post) => {
    if (!post.updatedAt) return latest;
    if (!latest || post.updatedAt > latest) return post.updatedAt;
    return latest;
  }, undefined);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/services`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/blog`,
      ...(latestBlogUpdatedAt ? { lastModified: latestBlogUpdatedAt } : {}),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/freelance`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/freelance-web-developer-noida`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: "2026-10-18T00:00:00.000Z",
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: "2026-10-18T00:00:00.000Z",
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = Object.keys(SERVICES_DATA).map((slug) => ({
    url: `${baseUrl}/services/${slug}`,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    ...(post.updatedAt ? { lastModified: post.updatedAt } : {}),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const projectRoutes: MetadataRoute.Sitemap = PORTFOLIO_DATA.projects.map((project) => {
    const entry: MetadataRoute.Sitemap[number] = {
      url: `${baseUrl}/projects/${project.slug}`,
      changeFrequency: "monthly",
      priority: project.featured ? 0.85 : 0.75,
    };
    if (project.lastModified) {
      entry.lastModified = `${project.lastModified}T00:00:00.000Z`;
    }
    return entry;
  });

  return [...staticRoutes, ...serviceRoutes, ...blogRoutes, ...projectRoutes];
}
