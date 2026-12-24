"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BlogWebListApi } from "@/services/Blog/blogService";

const Blog = () => {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchBlogs = async () => {
      const { data } = await BlogWebListApi({ pageNo: 0, pageSize: 100 });
      if (data) {
        const list = Array.isArray(data.responseData?.data) ? data.responseData.data
          : Array.isArray(data.data) ? data.data
          : Array.isArray(data) ? data : [];
        setAllPosts(list.filter(b => b.Status === 1));
      }
      setLoading(false);
    };
    fetchBlogs();
  }, []);

  const stripHtml = (html) => (html ?? "").replace(/<[^>]*>/g, "").trim();

  const formatDate = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleDateString("en-US", {
      year: "numeric", month: "long", day: "numeric"
    });
  };

  // First 3 always visible, rest shown when expanded
  const visiblePosts = showAll ? allPosts : allPosts.slice(0, 3);
  const hasMore = allPosts.length > 3;

  return (
    <section className="blog py-40 custom-blog-section">
      <div className="container">

        {/* Section Header */}
        <div className="text-center mb-56">
          <span className="fw-bold text-uppercase rounded-pill mb-12 d-inline-block px-16 py-6 section-tag">
            Blogs
          </span>
          <h2 className="text-3xx md-text-4xl fw-bold text-neutral-800 tracking-tight">
            Our Insightful Stories
          </h2>
          {/* <p className="text-gray-500 text-sm mt-8 mx-auto col-md-8">
            Explore the latest trends, deep-dives, and engineering insights from our top industry experts.
          </p> */}
        </div>

        {/* Skeleton */}
        {loading ? (
          <div className="row g-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="col-lg-4 col-md-6">
                <div className="premium-blog-card blog-skeleton" />
              </div>
            ))}
          </div>
        ) : allPosts.length === 0 ? (
          <p className="text-center text-gray-400 py-40">No blogs available at the moment.</p>
        ) : (
          <>
            {/* Cards grid */}
            <div className="row g-4">
              {visiblePosts.map((post) => (
                <div key={post.BlogKeyID} className="col-lg-4 col-md-6 d-flex">
                  <div className="premium-blog-card d-flex flex-column justify-content-between position-relative w-100">
                    <div>
                      {/* Image */}
                      <div className="blog-img-wrapper">
                        <Link href={`/blog-details?id=${post.BlogKeyID}`} className="w-100 h-100 d-block">
                          <img
                            src={post.BlogImage || "assets/images/thumbs/blog.jpg"}
                            alt={post.BlogTitle}
                            className="card-zoom-img"
                            onError={e => { e.target.src = "assets/images/thumbs/blog.jpg"; }}
                          />
                        </Link>
                      </div>
                      {/* Content */}
                      <div className="p-28">
                        <h4 className="mb-12 blog-card-title" style={{ minHeight: "56px" }}>
                          <Link href={`/blog-details?id=${post.BlogKeyID}`} className="text-line-2">
                            {post.BlogTitle}
                          </Link>
                        </h4>
                        <p className="blog-card-desc text-line-3 mb-0" style={{ minHeight: "72px" }}>
                          {stripHtml(post.BlogDescription)}
                        </p>
                      </div>
                    </div>
                    {/* Footer */}
                    <div className="flex-align flex-wrap gap-12 px-28 pb-28 pt-20 mt-auto">
                      <div className="d-flex align-items-center gap-6 py-6 px-12 rounded-pill meta-pill">
                        <span className="text-main-600 d-flex align-items-center">
                          <i className="ph ph-calendar-dots fw-bold text-base" />
                        </span>
                        <span className="fw-semibold text-gray-600 text-xs">
                          {formatDate(post.CreatedOn)}
                        </span>
                      </div>
                      <Link
                        href={`/blog-details?id=${post.BlogKeyID}`}
                        className="action-circle-btn ms-auto d-flex align-items-center justify-content-center"
                      >
                        <i className="ph-bold ph-arrow-up-right text-base" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Button — always show on homepage, show on blog page only if more than 3 */}
            {(isHomePage || hasMore) && (
              <div className="text-center mt-56">
                {isHomePage ? (
                  <Link
                    href="/blog"
                    className="btn px-40 py-16 rounded-pill fw-bold text-md d-inline-flex align-items-center gap-12 premium-view-all-btn"
                  >
                    View More
                    <i className="ph-bold ph-arrow-right" />
                  </Link>
                ) : (
                  <button
                    onClick={() => setShowAll(prev => !prev)}
                    className="btn px-40 py-16 rounded-pill fw-bold text-md d-inline-flex align-items-center gap-12 premium-view-all-btn"
                    style={{ border: "none", cursor: "pointer" }}
                  >
                    {showAll ? (
                      <>Show Less <i className="ph-bold ph-caret-up" /></>
                    ) : (
                      <>View All Blogs <i className="ph-bold ph-caret-down" /></>
                    )}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .premium-blog-card {
          height: 100%;
        }
        .blog-skeleton {
          min-height: 340px; border-radius: 12px;
          background: linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%);
          background-size: 200% 100%; animation: shimmer 1.2s infinite;
        }
      `}</style>
    </section>
  );
};

export default Blog;