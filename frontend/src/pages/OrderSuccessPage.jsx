import React from "react";
import Footer from "../components/Layout/Footer";
import Header from "../components/Layout/Header";
import Lottie from "react-lottie";
import animationData from "../Assests/animations/107043-success.json";
import { useLanguage } from "../context/LanguageContext";

const OrderSuccessPage = () => {
    return (
        <div>
            <Header />
            <Success />
            <Footer />
        </div>
    );
};

const Success = () => {
    const { t } = useLanguage();
    const defaultOptions = {
        loop: false,
        autoplay: true,
        animationData: animationData,
        rendererSettings: {
            preserveAspectRatio: "xMidYMid slice",
        },
    };
    return (
        <div>
            <Lottie options={defaultOptions} width={300} height={300} />
            <h5 className="text-center mb-14 text-[25px] text-[#000000a1]">
                {t("orderSuccess.message")}
            </h5>
            <br />
            <br />
        </div>
    );
};

export default OrderSuccessPage;