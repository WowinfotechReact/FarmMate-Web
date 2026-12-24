"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import query from "jquery";
import { GetCartDetailsApi } from "@/services/Cart/cartService";
import { GetWishlistApi } from "@/services/Wishlist/wishlistService";
import { CategoryLookupApi } from "@/services/Category/categoryService";
import { isUserLoggedIn, getUserData, clearUserSession } from "@/helper/userSession";

const HeaderOne = () => {
  let pathname = usePathname();
  const router = useRouter();

  // Returns true when href matches current page
  const isNavActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const [scroll, setScroll] = useState(false);

  // ── Cart count (live from API) ──
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // ── Auth state for Login vs Profile ──
  const [loggedIn, setLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    setLoggedIn(isUserLoggedIn());
    setUserData(getUserData());
  }, [pathname]);

  useEffect(() => {
    const fetchCartCount = async () => {
      if (!isUserLoggedIn()) {
        setCartCount(0);
        return;
      }
      try {
        const { data } = await GetCartDetailsApi();
        if (data) {
          const inner = data.responseData?.data ?? data.data ?? {};
          const list = Array.isArray(inner.cartItems) ? inner.cartItems : [];
          const count =
            inner.cartSummary?.totalItems ??
            list.reduce((sum, item) => sum + Number(item.quantity ?? 1), 0);
          setCartCount(count);
        }
      } catch (err) {
        console.error("Error fetching cart count:", err);
      }
    };
    fetchCartCount();

    // Listen for cart changes from anywhere in the app
    window.addEventListener("cart:updated", fetchCartCount);
    return () => window.removeEventListener("cart:updated", fetchCartCount);
  }, [pathname, loggedIn]);

  useEffect(() => {
    const fetchWishlistCount = async () => {
      if (!isUserLoggedIn()) { setWishlistCount(0); return; }
      try {
        const { data } = await GetWishlistApi();
        if (data) {
          const count = data.totalCount
            ?? data.responseData?.data?.length
            ?? (Array.isArray(data.responseData?.data) ? data.responseData.data.length
              : Array.isArray(data.responseData) ? data.responseData.length : 0);
          setWishlistCount(count);
        }
      } catch {}
    };
    fetchWishlistCount();

    // Listen for wishlist changes from anywhere in the app
    window.addEventListener("wishlist:updated", fetchWishlistCount);
    return () => window.removeEventListener("wishlist:updated", fetchWishlistCount);
  }, [pathname, loggedIn]);

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    clearUserSession();
    setLoggedIn(false);
    setUserData(null);
    setCartCount(0);
    setWishlistCount(0);
    setShowLogoutConfirm(false);
    window.location.href = "/login";
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleScroll = () => {
        setScroll(window.pageYOffset > 150);
      };

      // Attach the scroll event listener
      window.addEventListener("scroll", handleScroll);

      // Select2 init removed — dropdown is commented out
      // const selectElement = query(".js-example-basic-single");
      // selectElement.select2();

      // Cleanup function
      return () => {
        // Remove the scroll event listener
        window.removeEventListener("scroll", handleScroll);

        // Destroy Select2 instance if it exists
        // if (selectElement.data("select2")) {
        //   selectElement.select2("destroy");
        // }
      };
    }
  }, []);

  // Set the default language
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  // Set the default currency
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const handleCurrencyChange = (currency) => {
    setSelectedCurrency(currency);
  };

  // ── Category Lookup ──
  const [categories, setCategories] = useState([]);
  // ── Search query ──
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      const { data } = await CategoryLookupApi();
      if (data) {
        const list = Array.isArray(data.responseData?.data) ? data.responseData.data
          : Array.isArray(data.responseData) ? data.responseData
          : Array.isArray(data.data) ? data.data
          : Array.isArray(data) ? data : [];
        setCategories(list);
      }
    };
    fetchCategories();
  }, []);
  const [menuActive, setMenuActive] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const handleMenuClick = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };
  const handleMenuToggle = () => {
    setMenuActive(!menuActive);
  };

  // Search control support
  const [activeSearch, setActiveSearch] = useState(false);
  const handleSearchToggle = () => {
    setActiveSearch(!activeSearch);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/products?search=${encodeURIComponent(q)}`);
    setActiveSearch(false);
  };

  // category control support
  const [activeCategory, setActiveCategory] = useState(false);
  const handleCategoryToggle = () => {
    setActiveCategory(!activeCategory);
  };
  const [activeIndexCat, setActiveIndexCat] = useState(null);
  const handleCatClick = (index) => {
    setActiveIndexCat(activeIndexCat === index ? null : index);
  };

  return (
    <>
      <style>{`
        .nav-menu__link--active {
          color: var(--main-600) !important;
          font-weight: 600 !important;
          position: relative;
        }
        .nav-menu__link--active::after {
          content: "" !important;
          position: absolute !important;
          bottom: -2px !important;
          left: 0 !important;
          width: 100% !important;
          height: 2px !important;
          background: var(--main-600) !important;
          border-radius: 2px !important;
        }
        
        /* Profile dropdown styles */
        .profile-dropdown-wrapper {
          position: relative;
          display: inline-block;
        }
        
        .profile-dropdown-wrapper .on-hover-dropdown {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          left: auto;
          min-width: 200px;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
          padding: 8px 0;
          opacity: 0;
          visibility: hidden;
          transform: translateY(-8px);
          transition: all 0.25s ease;
          z-index: 999;
          border: 1px solid rgba(0, 0, 0, 0.06);
          list-style: none;
        }
        
        .profile-dropdown-wrapper:hover .on-hover-dropdown {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }
        
        .profile-dropdown-wrapper .on-hover-dropdown li {
          list-style: none;
        }
        
        .profile-dropdown-wrapper .on-hover-dropdown li a,
        .profile-dropdown-wrapper .on-hover-dropdown li button {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 18px;
          color: #4a5568;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.15s ease;
          border: none;
          background: none;
          width: 100%;
          text-align: left;
          cursor: pointer;
        }
        
        .profile-dropdown-wrapper .on-hover-dropdown li a:hover,
        .profile-dropdown-wrapper .on-hover-dropdown li button:hover {
          background-color: #f7fafc;
          color: #1a5c38;
        }
        
        .profile-dropdown-wrapper .on-hover-dropdown li a .ph,
        .profile-dropdown-wrapper .on-hover-dropdown li button .ph {
          font-size: 1.2rem;
          color: #718096;
        }
        
        .profile-dropdown-wrapper .on-hover-dropdown li a:hover .ph,
        .profile-dropdown-wrapper .on-hover-dropdown li button:hover .ph {
          color: #1a5c38;
        }
        
        .profile-dropdown-wrapper .on-hover-dropdown .dropdown-divider {
          height: 1px;
          background: #e2e8f0;
          margin: 6px 0;
        }
        
        /* Profile trigger button */
        .profile-trigger {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          padding: 6px 12px;
          border-radius: 8px;
          transition: all 0.2s ease;
          text-decoration: none;
          position: relative;
        }
        
        .profile-trigger:hover {
          background-color: #f7fafc;
        }
        
        .profile-trigger .profile-icon {
          font-size: 1.6rem;
          color: #4a5568;
        }
        
        .profile-trigger .profile-name {
          font-size: 0.9rem;
          color: #4a5568;
          font-weight: 500;
          max-width: 100px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .profile-trigger .profile-chevron {
          font-size: 0.8rem;
          color: #a0aec0;
          transition: transform 0.2s ease;
        }
        
        .profile-dropdown-wrapper:hover .profile-chevron {
          transform: rotate(180deg);
        }
      `}</style>
      <div className='overlay' />
      <div
        className={`side-overlay ${(menuActive || activeCategory) && "show"}`}
      />
      {/* ==================== Search Box Start Here ==================== */}
      <form onSubmit={handleSearchSubmit} className={`search-box ${activeSearch && "active"}`}>
        <button
          onClick={handleSearchToggle}
          type='button'
          className='search-box__close position-absolute inset-block-start-0 inset-inline-end-0 m-16 w-48 h-48 border border-gray-100 rounded-circle flex-center text-white hover-text-gray-800 hover-bg-white text-2xl transition-1'
        >
          <i className='ph ph-x' />
        </button>
        <div className='container'>
          <div className='position-relative'>
            <input
              type='text'
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value.replace(/^\s+/, ''))}
              className='form-control py-16 px-24 text-xl rounded-pill pe-64'
              placeholder='Search for a product or brand'
            />
            <button
              type='submit'
              className='w-48 h-48 bg-main-600 rounded-circle flex-center text-xl text-white position-absolute top-50 translate-middle-y inset-inline-end-0 me-8'
            >
              <i className='ph ph-magnifying-glass' />
            </button>
          </div>
        </div>
      </form>
      {/* ==================== Search Box End Here ==================== */}
      {/* ==================== Mobile Menu Start Here ==================== */}
      <div
        className={`mobile-menu scroll-sm d-lg-none d-block ${menuActive && "active"
          }`}
      >
        <button
          onClick={() => {
            handleMenuToggle();
            setActiveIndex(null);
          }}
          type='button'
          className='close-button'
        >
          <i className='ph ph-x' />{" "}
        </button>
        <div className='mobile-menu__inner'>
          <Link href='/' className='mobile-menu__logo'>
            <img src='/assets/images/logo/agri_logo.webp' alt='Logo' />
          </Link>
          <div className='mobile-menu__menu'>
            {/* Nav Menu Start */}
            <ul className='nav-menu flex-align nav-menu--mobile'>
              <li className='on-hover-item nav-menu__item '>
                <Link href='/' className={`nav-menu__link${isNavActive('/') ? ' nav-menu__link--active' : ''}`}>
                  Home
                </Link>
              </li>
              <li className='on-hover-item nav-menu__item '>
                <Link href='/products' className={`nav-menu__link${isNavActive('/products') ? ' nav-menu__link--active' : ''}`}>
                  Products
                </Link>
              </li>
              <li className='on-hover-item nav-menu__item '>
                <Link href='/about-us' className={`nav-menu__link${isNavActive('/about-us') ? ' nav-menu__link--active' : ''}`}>
                  About Us
                </Link>
              </li>
              <li className='on-hover-item nav-menu__item '>
                <Link href='/blog' className={`nav-menu__link${isNavActive('/blog') ? ' nav-menu__link--active' : ''}`}>
                  Blogs
                </Link>
              </li>
              <li className='on-hover-item nav-menu__item '>
                <Link href='/contact' className={`nav-menu__link${isNavActive('/contact') ? ' nav-menu__link--active' : ''}`}>
                  Contact Us
                </Link>
              </li>
            </ul>
            {/* Nav Menu End */}
          </div>
        </div>
      </div>
      {/* ==================== Mobile Menu End Here ==================== */}
      {/* ======================= Middle Top Start ========================= */}
      <div className='header-top bg-main-600 flex-between'>
        <div className='container '>
          <div className='flex-between flex-wrap gap-8'>
            <ul className='flex-align flex-wrap d-none d-md-flex'>
              <li className='border-right-item d-flex align-items-center gap-10'>
                <Link
                  href='#'
                  className='text-white font-s text-sm hover-text-decoration-underline'
                >
                  Call to order :
                </Link>
                <span className="text-md text-white d-flex  "><a href="tel:91-9207168006" className="text-white">+91 9207168006</a></span>
              </li>
            </ul>
            <ul className="flex-align flex-wrap d-none d-xl-flex">
              <li className="border-right-item pe-12 me-12">
                <span className="text-white">
                  Buy one get one free on{" "}
                  <span style={{ color: "#FFD700" }}>first order</span>
                </span>
              </li>
            </ul>
            <ul className='header-top__right flex-align flex-wrap'>
              <li className='on-hover-item border-right-item border-right-item-sm-space  arrow-white'>
                {/* Display the selected language here */}
                <Link
                  href='#'
                  className='selected-text text-white text-sm py-8'
                >
                  {selectedLanguage}
                </Link>
                <ul className='selectable-text-list on-hover-dropdown common-dropdown common-dropdown--sm max-h-200 scroll-sm px-0 py-8'>
                  <li>
                    <Link
                      href='#'
                      className='hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0'
                      onClick={() => handleLanguageChange("English")}
                    >
                      English
                    </Link>
                  </li>
                  <li>
                    <Link
                      href='#'
                      className='hover-bg-gray-100 text-gray-500 text-xs py-6 px-16 flex-align gap-8 rounded-0'
                      onClick={() => handleLanguageChange("Malayalam")}
                    >
                      Malayalam
                    </Link>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </div>
      {/* ======================= Middle Top End ========================= */}
      {/* ======================= Middle Header Start ========================= */}
      <header className='header-middle  border-bottom border-gray-100'>
        <div className='container '>
          <nav className='header-inner flex-between'>
            {/* Logo Start */}
            <div className='logo'>
              <Link href='/' className='link'>
                <img src='/assets/images/logo/agri_logo.webp' alt='Logo' />
              </Link>
            </div>
            {/* Logo End  */}
            {/* form location Start */}
            <form
              onSubmit={handleSearchSubmit}
              className='flex-align flex-wrap form-location-wrapper'
            >
              <div className='search-form d-sm-flex d-none' style={{ minWidth: 460, maxWidth: 640, flex: 1 }}>
                <div className='search-form__wrapper position-relative w-100'>
                  <input
                    type='text'
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value.replace(/^\s+/, ''))}
                    className='search-form__input common-input py-13 ps-16 pe-18 rounded-pill pe-44 w-100'
                    placeholder='Search for a product or brand'
                  />
                  <button
                    type='submit'
                    disabled={!searchQuery.trim()}
                    className='w-32 h-32 rounded-circle flex-center text-xl text-white position-absolute top-50 translate-middle-y inset-inline-end-0 me-8'
                    style={{
                      background: searchQuery.trim() ? "#1a5c38" : "#a0b8a8",
                      cursor: searchQuery.trim() ? "pointer" : "not-allowed",
                      transition: "background 0.2s",
                      border: "none",
                    }}
                  >
                    <i className='ph ph-magnifying-glass' />
                  </button>
                </div>
              </div>
            </form>
            {/* form location start */}
            {/* Header Middle Right start */}
            <div className='header-right flex-align d-lg-block d-none'>
              <div className='flex-align flex-wrap gap-12'>
                <button
                  type='button'
                  className='search-icon flex-align d-lg-none d-flex gap-4 item-hover'
                >
                  <span className='text-2xl text-gray-700 d-flex position-relative item-hover__text'>
                    <i className='ph ph-magnifying-glass' />
                  </span>
                </button>
                <Link href='/wishlist' className='flex-align gap-4 item-hover'>
                  <span className='text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text'>
                    <i className='ph ph-heart' />
                    <span className='w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4'>
                      {wishlistCount}
                    </span>
                  </span>
                  <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>
                    Wishlist
                  </span>
                </Link>
                <Link href='/cart' className='flex-align gap-4 item-hover'>
                  <span className='text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text'>
                    <i className='ph ph-shopping-cart-simple' />
                    <span className='w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4'>
                      {cartCount}
                    </span>
                  </span>
                  <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>
                    Cart
                  </span>
                </Link>
                {loggedIn ? (
                  <div className='profile-dropdown-wrapper'>
                    <div className='profile-trigger'>
                      <span className='profile-icon'>
                        <i className='ph ph-user-circle' />
                      </span>
                      <span className='profile-name'>
                        {userData?.firstName || userData?.name || "Profile"}
                      </span>
                      <span className='profile-chevron'>
                        <i className='ph ph-caret-down' />
                      </span>
                    </div>
                    <ul className='on-hover-dropdown'>
                      <li>
                        <Link href='/profile'>
                          <span className='ph ph-user' />
                          <span>My Profile</span>
                        </Link>
                      </li>
                      <li>
                        <button type='button' onClick={() => setShowLogoutConfirm(true)}>
                          <span className='ph ph-sign-out' />
                          <span>Logout</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                ) : (
                  <Link href='/login' className='flex-align gap-4 item-hover'>
                    <span className='text-2xl text-gray-700 d-flex position-relative  item-hover__text'>
                      <i className='ph ph-user' />
                    </span>
                    <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>
                      Login
                    </span>
                  </Link>
                )}
              </div>
            </div>
            {/* Header Middle Right End  */}
          </nav>
        </div>
      </header>
      {/* ======================= Middle Header End ========================= */}
      {/* ==================== Header Start Here ==================== */}
      <header
        className={`header bg-white border-bottom border-gray-100 ${scroll && "fixed-header"
          }`}
      >
        <div className='container '>
          <nav className='header-inner d-flex align-items-center justify-content-between gap-8'>
            <div className='flex-align menu-category-wrapper'>
              {/* Category Dropdown Start */}
              <div className='category on-hover-item'>
                <button
                  onClick={handleCategoryToggle}
                  type='button'
                  className='category__button category__buttonn flex-align gap-8 fw-medium p-16  border-gray-100 text-heading'
                >
                  <span className='icon text-2xl d-xs-flex d-none'>
                    <i className='ph ph-dots-nine' />
                  </span>
                  <span className='d-sm-flex d-none'>Browse</span> Categories
                  <span className='arrow-icon text-xl d-flex'>
                    <i className='ph ph-caret-down' />
                  </span>
                </button>
                <div
                  className={`responsive-dropdown cat on-hover-dropdown common-dropdown nav-submenu p-0 submenus-submenu-wrapper ${activeCategory && "active"
                    }`}
                >
                  <button
                    onClick={() => {
                      handleCategoryToggle();
                      setActiveIndexCat(null);
                    }}
                    type='button'
                    className='close-responsive-dropdown rounded-circle text-xl position-absolute inset-inline-end-0 inset-block-start-0 mt-4 me-8 d-lg-none d-flex'
                  >
                    {" "}
                    <i className='ph ph-x' />{" "}
                  </button>
                  {/* Logo Start */}
                  <div className='logo px-16 d-lg-none d-block'>
                    <Link href='/' className='link'>
                      <img src='/assets/images/logo/agri_logo.webp' alt='Logo' />
                    </Link>
                  </div>
                  {/* Logo End */}
                  <ul className='scroll-sm p-0 py-8 w-300 max-h-400 overflow-y-auto headert'>
                    {categories.length === 0 ? (
                      <li>
                        <span className='text-gray-400 text-15 py-12 px-16 d-block'>
                          Loading categories…
                        </span>
                      </li>
                    ) : categories.map((cat, idx) => {
                      const keyID = cat.CategoryKeyID ?? cat.categoryKeyID ?? cat.keyID ?? idx;
                      const label = cat.Category ?? cat.CategoryName ?? cat.category ?? cat.name ?? `Category ${idx + 1}`;
                      return (
                        <li key={`browse-cat-${keyID}-${idx}`}>
                          <Link
                            href={`/products?categoryKeyID=${keyID}`}
                            className='text-gray-500 text-15 py-12 px-16 flex-align gap-8 rounded-0'
                          >
                            <span className='text-xl d-flex'>
                              <i className='ph ph-leaf' />
                            </span>
                            <span>{label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
              {/* Category Dropdown End  */}
            </div>
            {/* Menu Start — centered between category button and right-side buttons */}
            <div className='header-menu d-lg-flex d-none' style={{ flex: 1, justifyContent: 'center' }}>
              {/* Nav Menu Start */}
              <ul className='nav-menu flex-align '>
                <li className='on-hover-item nav-menu__item '>
                  <Link href='/' className={`nav-menu__link${isNavActive('/') ? ' nav-menu__link--active' : ''}`}>
                    Home
                  </Link>
                </li>
                <li className='on-hover-item nav-menu__item '>
                  <Link href='/products' className={`nav-menu__link${isNavActive('/products') ? ' nav-menu__link--active' : ''}`}>
                    Products
                  </Link>
                </li>
                <li className='on-hover-item nav-menu__item '>
                  <Link href='/about-us' className={`nav-menu__link${isNavActive('/about-us') ? ' nav-menu__link--active' : ''}`}>
                    About Us
                  </Link>
                </li>
                <li className='on-hover-item nav-menu__item '>
                  <Link href='/blog' className={`nav-menu__link${isNavActive('/blog') ? ' nav-menu__link--active' : ''}`}>
                    Blogs
                  </Link>
                </li>
                <li className='on-hover-item nav-menu__item '>
                  <Link href='/contact' className={`nav-menu__link${isNavActive('/contact') ? ' nav-menu__link--active' : ''}`}>
                    Contact Us
                  </Link>
                </li>
              </ul>
              {/* Nav Menu End */}
            </div>
            {/* Menu End  */}
            {/* Header Right start */}
            <div className='header-right flex-align'>
              <a
                href='/free-consultation'
                className='bg-main-600 text-white p-12 h-100 hover-bg-main-800 flex-align gap-8 text-lg d-lg-flex d-none'
              >
                Get a free consultation
              </a>
              <div className='me-16 d-lg-none d-block'>
                <div className='flex-align flex-wrap gap-12'>
                  <button
                    onClick={handleSearchToggle}
                    type='button'
                    className='search-icon flex-align d-lg-none d-flex gap-4 item-hover'
                  >
                    <span className='text-2xl text-gray-700 d-flex position-relative item-hover__text'>
                      <i className='ph ph-magnifying-glass' />
                    </span>
                  </button>
                  <Link
                    href='/wishlist'
                    className='flex-align gap-4 item-hover'
                  >
                    <span className='text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text'>
                      <i className='ph ph-heart' />
                      <span className='w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4'>
                        {wishlistCount}
                      </span>
                    </span>
                    <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>
                      Wishlist
                    </span>
                  </Link>
                  <Link href='/cart' className='flex-align gap-4 item-hover'>
                    <span className='text-2xl text-gray-700 d-flex position-relative me-6 mt-6 item-hover__text'>
                      <i className='ph ph-shopping-cart-simple' />
                      <span className='w-16 h-16 flex-center rounded-circle bg-main-600 text-white text-xs position-absolute top-n6 end-n4'>
                        {cartCount}
                      </span>
                    </span>
                    <span className='text-md text-gray-500 item-hover__text d-none d-lg-flex'>
                      Cart
                    </span>
                  </Link>
                </div>
              </div>
              <button
                onClick={handleMenuToggle}
                type='button'
                className='toggle-mobileMenu d-lg-none ms-3n text-gray-800 text-4xl d-flex'
              >
                {" "}
                <i className='ph ph-list' />{" "}
              </button>
            </div>
            {/* Header Right End  */}

          </nav>
        </div>
      </header>
      {/* ==================== Header End Here ==================== */}

      {/* ── Logout Confirmation Modal ── */}
      {showLogoutConfirm && (
        <>
          <div
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 9999, backdropFilter: "blur(2px)" }}
            onClick={() => setShowLogoutConfirm(false)}
          />
          <div style={{
            position: "fixed", top: "50%", left: "50%",
            transform: "translate(-50%,-50%)",
            background: "#fff", borderRadius: 16,
            width: "100%", maxWidth: 360,
            padding: "32px 28px", zIndex: 10000,
            boxShadow: "0 24px 64px rgba(0,0,0,0.2)",
            textAlign: "center",
            animation: "logoutModalIn 0.18s ease",
          }}>
            <div style={{ width: 56, height: 56, background: "#fff4f4", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "1.6rem", color: "#dc2626" }}>
              <i className="ph ph-sign-out" />
            </div>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "#1a2e20", margin: "0 0 8px" }}>
              Confirm Logout
            </h3>
            <p style={{ fontSize: "0.83rem", color: "#6b7c6b", margin: "0 0 24px", lineHeight: 1.5 }}>
              Are you sure you want to logout?
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type='button'
                onClick={() => setShowLogoutConfirm(false)}
                style={{ flex: 1, padding: "10px", border: "1.5px solid #dde5d9", borderRadius: 8, background: "#fff", fontSize: "0.85rem", fontWeight: 600, color: "#555", cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={handleLogout}
                style={{ flex: 1, padding: "10px", border: "none", borderRadius: 8, background: "#dc2626", fontSize: "0.85rem", fontWeight: 600, color: "#fff", cursor: "pointer" }}
              >
                Yes, Logout
              </button>
            </div>
          </div>
          <style>{`@keyframes logoutModalIn { from{opacity:0;transform:translate(-50%,-48%) scale(0.96)} to{opacity:1;transform:translate(-50%,-50%) scale(1)} }`}</style>
        </>
      )}
    </>
  );
};

export default HeaderOne;