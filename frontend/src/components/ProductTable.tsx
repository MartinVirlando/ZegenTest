import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  flexRender,
} from '@tanstack/react-table';
import type { ColumnDef, SortingState } from '@tanstack/react-table';
import { fetchProducts, fetchCategories, fetchProductsByCategory } from '../services/api';
import type { Product } from '../types/product';
import './ProductTable.css';

const ProductTable: React.FC = () => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  
  const {
    data: productsData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: [
      'products',
      pagination.pageIndex,
      pagination.pageSize,
      searchQuery,
      selectedCategory,
    ],
    queryFn: () => {
      const skip = pagination.pageIndex * pagination.pageSize;
      
      if (selectedCategory !== 'all') {
        return fetchProductsByCategory(selectedCategory, skip, pagination.pageSize);
      }
      
      return fetchProducts(skip, pagination.pageSize, searchQuery);
    },
    placeholderData: (previousData) => previousData,
  });

  
  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        size: 60,
      },
      {
        accessorKey: 'thumbnail',
        header: 'Image',
        cell: (info) => (
          <img
            src={info.getValue() as string}
            alt="product"
            className="product-thumbnail"
          />
        ),
        enableSorting: false,
        size: 80,
      },
      {
        accessorKey: 'title',
        header: 'Title',
        cell: (info) => <div className="product-title">{info.getValue() as string}</div>,
        size: 200,
      },
      {
        accessorKey: 'brand',
        header: 'Brand',
        size: 120,
      },
      {
        accessorKey: 'category',
        header: 'Category',
        size: 120,
      },
      {
        accessorKey: 'price',
        header: 'Price',
        cell: (info) => `$${(info.getValue() as number).toFixed(2)}`,
        size: 100,
      },
      {
        accessorKey: 'rating',
        header: 'Rating',
        cell: (info) => (
          <div className="rating">
            {(info.getValue() as number).toFixed(1)}
          </div>
        ),
        size: 100,
      },
      {
        accessorKey: 'stock',
        header: 'Stock',
        cell: (info) => {
          const stock = info.getValue() as number;
          return (
            <span className={stock > 50 ? 'stock-high' : stock > 20 ? 'stock-medium' : 'stock-low'}>
              {stock}
            </span>
          );
        },
        size: 80,
      },
    ],
    []
  );

  const table = useReactTable({
    data: productsData?.products || [],
    columns,
    pageCount: Math.ceil((productsData?.total || 0) / pagination.pageSize),
    state: {
      pagination,
      sorting,
    },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    manualPagination: true,
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setPagination({ ...pagination, pageIndex: 0 });
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
    setPagination({ ...pagination, pageIndex: 0 });
    setSearchQuery(''); 
  };

  if (isError) {
    return (
      <div className="error-container">
        <h2>Error Loading Products</h2>
        <p>{(error as Error).message}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="product-table-container">
      <div className="filters-container">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>
        
        <div className="category-filter">
          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="category-select"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => {
              const categoryStr = String(category);
              return (
                <option key={categoryStr} value={categoryStr}>
                  {categoryStr.charAt(0).toUpperCase() + categoryStr.slice(1).replace(/-/g, ' ')}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table className="product-table">
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        onClick={header.column.getToggleSortingHandler()}
                        style={{ cursor: header.column.getCanSort() ? 'pointer' : 'default' }}
                      >
                        <div className="header-content">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {header.column.getCanSort() && (
                            <span className="sort-indicator">
                              {{
                                asc: ' ▲',
                                desc: ' ▼',
                              }[header.column.getIsSorted() as string] ?? ''}
                            </span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination-container">
            <div className="pagination-info">
              Showing {pagination.pageIndex * pagination.pageSize + 1} to{' '}
              {Math.min(
                (pagination.pageIndex + 1) * pagination.pageSize,
                productsData?.total || 0
              )}{' '}
              of {productsData?.total || 0} products
            </div>

            <div className="pagination-controls">
              <button
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
                className="pagination-btn"
              >
                {'<<'}
              </button>
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="pagination-btn"
              >
                {'<'}
              </button>
              <span className="page-indicator">
                Page {pagination.pageIndex + 1} of {table.getPageCount()}
              </span>
              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="pagination-btn"
              >
                {'>'}
              </button>
              <button
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
                className="pagination-btn"
              >
                {'>>'}
              </button>
            </div>

            <div className="page-size-selector">
              <select
                value={pagination.pageSize}
                onChange={(e) => {
                  setPagination({
                    pageIndex: 0,
                    pageSize: Number(e.target.value),
                  });
                }}
                className="page-size-select"
              >
                {[10, 20, 30, 50].map((size) => (
                  <option key={size} value={size}>
                    Show {size}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ProductTable;