import React from "react";
import DashboardHeader from "../../components/Shop/Layout/DashboardHeader";
import DashboardSideBar from "../../components/Shop/Layout/DashboardSideBar";
import ShopAnalytics from "../../components/Shop/ShopAnalytics";

const ShopAnalyticsPage = () => {
  return (
    <div>
      <DashboardHeader />
      <div className="flex justify-between w-full">
        <div className="w-[80px] 800px:w-[330px]">
          <DashboardSideBar active={13} />
        </div>
        <div className="w-full overflow-auto">
          <ShopAnalytics />
        </div>
      </div>
    </div>
  );
};

export default ShopAnalyticsPage;
