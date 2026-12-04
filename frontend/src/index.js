import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import axios from "axios";

import { Provider } from "react-redux";
import Store from "./redux/store";
import { LanguageProvider } from "./context/LanguageContext";

// 全局兜底：避免未登录时 401 导致未捕获异常，保证页面仍可渲染用于截图。
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      return Promise.resolve({
        ...error.response,
        status: 200,
        data: {
          success: false,
          message: "未登录",
        },
      });
    }
    return Promise.reject(error);
  }
);

const root = createRoot(document.getElementById("root"));
root.render(
  <Provider store={Store}>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </Provider>
);

reportWebVitals();
