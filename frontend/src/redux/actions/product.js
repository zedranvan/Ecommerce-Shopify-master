import axios from "axios";
import { server } from "../../server";
import { productData } from "../../static/data";

// 确保商品至少有一张可用的图片 URL（供 Best Deals / Featured 等展示）
const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80";
const CATEGORY_IMAGES = {
  "Computers and Laptops": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80",
  "Computers and Laptop": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80",
  Computers: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80",
  "Mobile and Tablets": "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80",
  Phones: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80",
  Others: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=400&q=80",
  Shoes: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80",
  "Music and Gaming": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",
  Clothing: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=400&q=80",
  Home: "https://images.unsplash.com/photo-1534073828943-f801091bb18c?auto=format&fit=crop&w=400&q=80",
  Books: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&w=400&q=80",
  Accessories: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80",
};

function ensureProductImage(p) {
  const fromImages = p.images?.[0];
  const fromImageUrl = p.image_Url?.[0]?.url;
  const firstUrl = fromImages || fromImageUrl;
  const hasImage =
    typeof firstUrl === "string" && firstUrl.length > 0;
  if (hasImage)
    return {
      ...p,
      images: Array.isArray(p.images) && p.images.length ? p.images : [firstUrl],
    };
  const fallback =
    (p.category && CATEGORY_IMAGES[p.category]) || DEFAULT_IMAGE;
  return { ...p, images: [fallback] };
}

// create product
export const createProduct = (newForm) => async (dispatch) => {
  try {
    dispatch({
      type: "productCreateRequest",
    });

    const config = { headers: { "Content-Type": "multipart/form-data" } };

    const { data } = await axios.post(
      `${server}/product/create-product`,
      newForm,
      config
    );
    dispatch({
      type: "productCreateSuccess",
      payload: data.product,
    });
  } catch (error) {
    dispatch({
      type: "productCreateFail",
      payload: error.response.data.message,
    });
  }
};

// get All Products of a shop
export const getAllProductsShop = (id) => async (dispatch) => {
  try {
    dispatch({
      type: "getAllProductsShopRequest",
    });

    const { data } = await axios.get(
      `${server}/product/get-all-products-shop/${id}`
    );
    dispatch({
      type: "getAllProductsShopSuccess",
      payload: data.products,
    });
  } catch (error) {
    dispatch({
      type: "getAllProductsShopFailed",
      payload: error.response.data.message,
    });
  }
};

// get single product (for edit)
export const getProductById = (id) => async (dispatch) => {
  try {
    dispatch({ type: "getProductByIdRequest" });
    const { data } = await axios.get(
      `${server}/product/get-shop-product/${id}`,
      { withCredentials: true }
    );
    dispatch({
      type: "getProductByIdSuccess",
      payload: data.product,
    });
  } catch (error) {
    dispatch({
      type: "getProductByIdFailed",
      payload: error.response?.data?.message || "Failed to load product",
    });
  }
};

// update product of a shop
export const updateProduct = (id, formData) => async (dispatch) => {
  try {
    dispatch({ type: "productUpdateRequest" });
    const config = { headers: { "Content-Type": "multipart/form-data" } };
    const { data } = await axios.put(
      `${server}/product/update-shop-product/${id}`,
      formData,
      { ...config, withCredentials: true }
    );
    dispatch({
      type: "productUpdateSuccess",
      payload: data.product,
    });
  } catch (error) {
    dispatch({
      type: "productUpdateFail",
      payload: error.response?.data?.message || "Failed to update product",
    });
  }
};

// delete product of a shop
export const deleteProduct = (id) => async (dispatch) => {
  try {
    dispatch({
      type: "deleteProductRequest",
    });

    const { data } = await axios.delete(
      `${server}/product/delete-shop-product/${id}`,
      {
        withCredentials: true,
      }
    );

    dispatch({
      type: "deleteProductSuccess",
      payload: data.message,
    });
  } catch (error) {
    dispatch({
      type: "deleteProductFailed",
      payload: error.response.data.message,
    });
    throw error;
  }
};

// get all products（API 无数据或失败时使用静态商品数据；统一保证每条都有可用图片）
export const getAllProducts = () => async (dispatch) => {
  try {
    dispatch({
      type: "getAllProductsRequest",
    });

    const { data } = await axios.get(`${server}/product/get-all-products`);
    const raw =
      data?.products && data.products.length > 0
        ? data.products
        : productData.map((p, idx) => ({
            ...p,
            _id: p._id || `static-${p.id ?? idx}`,
          }));
    const list = raw.map(ensureProductImage);
    dispatch({
      type: "getAllProductsSuccess",
      payload: list,
    });
  } catch (error) {
    const fallback = productData.map((p, idx) => ({
      ...p,
      _id: p._id || `static-${p.id ?? idx}`,
    }));
    dispatch({
      type: "getAllProductsSuccess",
      payload: fallback.map(ensureProductImage),
    });
  }
};
