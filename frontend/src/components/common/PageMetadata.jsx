import { useEffect } from "react";
import { useLocation, matchPath } from "react-router-dom";

const pages = [
  {
    path: "/",
    title: "URL Shortener — Shorten, Share & Track Links",
    description:
      "Shorten long URLs, create custom aliases and track link clicks with detailed analytics. Start sharing short links without signing up.",
    robots: "index, follow",
  },
  {
    path: "/login",
    title: "Sign In — URL Shortener",
    description:
      "Sign in to manage your short links and access detailed click analytics.",
    robots: "index, follow",
  },
  {
    path: "/register",
    title: "Create Account — URL Shortener",
    description:
      "Create an account to customize short links, manage URLs and track link performance.",
    robots: "index, follow",
  },
  {
    path: "/dashboard",
    title: "Dashboard — URL Shortener",
    description: "Manage your short links and monitor their performance.",
    robots: "noindex, nofollow",
  },
  {
    path: "/analytics/:urlId",
    title: "Link Analytics — URL Shortener",
    description:
      "View click activity and detailed analytics for your short link.",
    robots: "noindex, nofollow",
  },
];

const notFound = {
  title: "Page Not Found — URL Shortener",
  description: "The requested page could not be found.",
  robots: "noindex, nofollow",
};

function updateMeta(name, content) {
  let meta = document.head.querySelector(`meta[name="${name}"]`);

  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", name);
    document.head.appendChild(meta);
  }

  meta.setAttribute("content", content);
}

function PageMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const page =
      pages.find(({ path }) => matchPath(path, pathname)) ?? notFound;

    document.title = page.title;

    updateMeta("description", page.description);
    updateMeta("robots", page.robots);
  }, [pathname]);

  return null;
}

export default PageMetadata;
