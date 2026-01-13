import axios from 'axios';
import type { ProductResponse } from '../types/product';

const API_BASE_URL = 'https://dummyjson.com';

export const fetchProducts = async (
  skip: number = 0,
  limit: number = 10,
  searchQuery?: string
): Promise<ProductResponse> => {
  try {
    let url = `${API_BASE_URL}/products`;
    
    if (searchQuery) {
      url = `${API_BASE_URL}/products/search?q=${encodeURIComponent(searchQuery)}`;
    }
    
    const response = await axios.get<ProductResponse>(url, {
      params: searchQuery ? { limit, skip } : { limit, skip },
    });
    
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch products');
  }
};

export const fetchProductsByCategory = async (
  category: string,
  skip: number = 0,
  limit: number = 10
): Promise<ProductResponse> => {
  try {
    const response = await axios.get<ProductResponse>(
      `${API_BASE_URL}/products/category/${category}`,
      {
        params: { limit, skip },
      }
    );
    return response.data;
  } catch (error) {
    throw new Error('Failed to fetch products by category');
  }
};

export const fetchCategories = async (): Promise<string[]> => {
  try {
    const response = await axios.get<any>(
      `${API_BASE_URL}/products/categories`
    );
    
    if (Array.isArray(response.data) && response.data.length > 0) {
      if (typeof response.data[0] === 'object' && response.data[0].slug) {
        
        return response.data.map((cat: any) => cat.slug);
      }
      
      return response.data;
    }
    return [];
  } catch (error) {
    throw new Error('Failed to fetch categories');
  }
};