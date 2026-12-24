"use client";

import React from "react";
import Link from "next/link";

const BreadcrumbTwo = () => {
  return (
    <div className='breadcrumb py-26 bg-color-one'>
      <div className='container '>
        <div className='breadcrumb-wrapper flex-between flex-wrap gap-16'>
          <h6 className='mb-0'>Shop Details</h6>
          <ul className='flex-align gap-8 flex-wrap'>
            <li className='text-sm'>
              <Link href='/' className='text-main-600 flex-align gap-8'>
                <i className='ph ph-house' />
                Home
              </Link>
            </li>
            <li className='flex-align text-gray-500'>
              <i className='ph ph-caret-right' />
            </li>
            <li className='text-sm'>
              <Link href='/products' className='text-main-600 flex-align gap-8'>
                Shop
              </Link>
            </li>
            <li className='flex-align text-gray-500'>
              <i className='ph ph-caret-right' />
            </li>
            <li className='text-sm'>
              <Link href='/' className='text-main-600 flex-align gap-8'>
                Biofertiliser
              </Link>
            </li>
            <li className='flex-align text-gray-500'>
              <i className='ph ph-caret-right' />
            </li>
            <li className='text-sm text-neutral-600'>Koncert-G</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BreadcrumbTwo;
