import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import styles from "../../styles/styles";
import EventCard from "./EventCard";
import { useLanguage } from "../../context/LanguageContext";

const Events = () => {
  const { t } = useLanguage();
  const { allEvents, isLoading } = useSelector((state) => state.events);

  return (
    <div>
      {!isLoading && (
        <div className={`${styles.section} ${styles.section_padding}`}>
          <div className={`${styles.heading}`}>
            <h1>{t("home.popularEvents")}</h1>
          </div>

          <div className="w-full grid">
            {allEvents && allEvents.length !== 0 && (
              <EventCard data={allEvents[0]} />
            )}
            <h4>
              {(!allEvents || allEvents.length === 0) && t("home.noEvents")}
            </h4>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
