"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GetBlogModelApi, BlogWebListApi } from "@/services/Blog/blogService";

const BlogDetails = () => {
  const searchParams = useSearchParams();
  const blogKeyID = searchParams.get("id");

  const [blog, setBlog] = useState(null);
  const [recentBlogs, setRecentBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatDate = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleDateString("en-US", {
      year: "numeric", month: "long", day: "numeric",
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      // GET /api/blog/blog-model?blogKeyID=xxx  — current blog
      if (blogKeyID) {
        const { data } = await GetBlogModelApi(blogKeyID);
        if (data) {
          // Try all possible nesting shapes
          const d =
            data.responseData?.data ??
            data.responseData ??
            data.data ??
            data;
          setBlog(d);
        }
      }

      // POST /api/blog/blog-weblist  — sidebar recent posts only
      const { data: listData } = await BlogWebListApi({ pageNo: 0, pageSize: 100 });
      if (listData) {
        const list = Array.isArray(listData.responseData?.data) ? listData.responseData.data
          : Array.isArray(listData.data) ? listData.data
          : Array.isArray(listData) ? listData : [];
        setRecentBlogs(
          list.filter(b => b.Status === 1 && b.BlogKeyID !== blogKeyID).slice(0, 5)
        );
      }

      setLoading(false);
    };

    fetchData();
  }, [blogKeyID]);

  // ── Skeleton ──
  if (loading) {
    return (
      <section className="bdp-page-wrapper">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-8">
              <div className="bdp-skeleton" style={{ height: 500 }} />
            </div>
            <div className="col-lg-4">
              <div className="bdp-skeleton" style={{ height: 300 }} />
            </div>
          </div>
        </div>
        <style>{`
          @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
          .bdp-skeleton{border-radius:12px;background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%);background-size:200% 100%;animation:shimmer 1.2s infinite;}
        `}</style>
      </section>
    );
  }

  // ── Not found ──
  if (!blog) {
    return (
      <section className="bdp-page-wrapper">
        <div className="container text-center" style={{ padding: "80px 0" }}>
          <i className="ph ph-newspaper" style={{ fontSize: "3rem", color: "#ccc", display: "block", marginBottom: 12 }} />
          <p style={{ color: "#aaa" }}>Blog not found.</p>
          <Link href="/blog" className="btn btn-main rounded-pill px-24 py-10 mt-16 d-inline-flex align-items-center gap-8">
            <i className="ph ph-arrow-left" /> Back to Blogs
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="bdp-page-wrapper">
      <div className="container">
        <div className="row g-5">

          {/* ── Left: Main Article ── */}
          <div className="col-lg-8">
            <article>

              {/* Blog Meta Data */}
              <div className="bdp-meta-container">
                <div className="bdp-meta-item">
                  <i className="ph-fill ph-calendar-blank" />
                  <span>{formatDate(blog.CreatedOn ?? blog.createdOn ?? blog.created_on)}</span>
                </div>
                <div className="bdp-meta-item">
                  <i className="ph-fill ph-user" />
                  <span>By Agri Expert Team</span>
                </div>
              </div>

              {/* Main Headline */}
              <h1 className="bdp-main-title">
                {blog.BlogTitle ?? blog.blogTitle ?? blog.title}
              </h1>

              {/* Featured Large Image */}
              {(blog.BlogImage ?? blog.blogImage ?? blog.image) && (
                <div className="bdp-featured-image-box">
                  <img
                    src={blog.BlogImage ?? blog.blogImage ?? blog.image}
                    alt={blog.BlogTitle ?? blog.blogTitle}
                    className="bdp-featured-img"
                    onError={e => { e.target.src = "assets/images/thumbs/blog.jpg"; }}
                  />
                </div>
              )}

              {/* Article Content */}
              <div
                className="bdp-article-text"
                dangerouslySetInnerHTML={{
                  __html: blog.BlogDescription ?? blog.blogDescription ?? blog.description ?? "",
                }}
              />

            </article>
          </div>

          {/* ── Right: Sidebar ── */}
          <div className="col-lg-4">
            <div className="bdp-sidebar-sticky">
              <div className="bdp-sidebar-widget">
                <h4 className="bdp-widget-title">Recent Updates</h4>

                {recentBlogs.length === 0 ? (
                  <p style={{ fontSize: "0.82rem", color: "#aaa" }}>No recent blogs.</p>
                ) : recentBlogs.map((post) => (
                  <div key={post.BlogKeyID} className="bdp-recent-post-item">
                    <img
                      src={post.BlogImage || "assets/images/thumbs/blog.jpg"}
                      alt={post.BlogTitle}
                      className="bdp-recent-thumb"
                      onError={e => { e.target.src = "assets/images/thumbs/blog.jpg"; }}
                    />
                    <div>
                      <Link href={`/blog-details?id=${post.BlogKeyID}`} className="bdp-recent-post-title">
                        {post.BlogTitle}
                      </Link>
                      <span className="bdp-recent-date">{formatDate(post.CreatedOn)}</span>
                    </div>
                  </div>
                ))}

              </div>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        .bdp-skeleton{border-radius:12px;background:linear-gradient(90deg,#f0f4f0 25%,#e4ede8 50%,#f0f4f0 75%);background-size:200% 100%;animation:shimmer 1.2s infinite;}
      `}</style>
    </section>
  );
};

export default BlogDetails;