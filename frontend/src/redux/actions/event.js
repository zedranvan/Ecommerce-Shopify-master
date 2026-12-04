import axios from "axios";
import { server } from "../../server";

const FALLBACK_EVENT_IMAGE =
  "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=600&q=80";
const fallbackEvents = [
  {
    _id: "static-event-1",
    name: "Flash Sale – Limited Time",
    description: "Limited time offers on selected products. Don't miss out!",
    category: "Phones",
    start_Date: new Date(),
    Finish_Date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    status: "Running",
    originalPrice: 299,
    discountPrice: 199,
    stock: 100,
    sold_out: 0,
    images: [FALLBACK_EVENT_IMAGE],
  },
];

// create event
export const createevent = (newForm) => async (dispatch) => {
  try {
    dispatch({
      type: "eventCreateRequest",
    });

    const config = { headers: { "Content-Type": "multipart/form-data" } };

    const { data } = await axios.post(
      `${server}/event/create-event`,
      newForm,
      config
    );
    dispatch({
      type: "eventCreateSuccess",
      payload: data.event,
    });
  } catch (error) {
    dispatch({
      type: "eventCreateFail",
      payload: error.response.data.message,
    });
  }
};

// get all events of a shop
export const getAllEventsShop = (id) => async (dispatch) => {
  try {
    dispatch({
      type: "getAlleventsShopRequest",
    });

    const { data } = await axios.get(`${server}/event/get-all-events/${id}`);
    dispatch({
      type: "getAlleventsShopSuccess",
      payload: data.events,
    });
  } catch (error) {
    dispatch({
      type: "getAlleventsShopFailed",
      payload: error.response.data.message,
    });
  }
};

// delete event of a shop
export const deleteEvent = (id) => async (dispatch) => {
  try {
    dispatch({
      type: "deleteeventRequest",
    });

    const { data } = await axios.delete(
      `${server}/event/delete-shop-event/${id}`,
      {
        withCredentials: true,
      }
    );

    dispatch({
      type: "deleteeventSuccess",
      payload: data.message,
    });
  } catch (error) {
    dispatch({
      type: "deleteeventFailed",
      payload: error.response.data.message,
    });
  }
};

// get all events（无数据或失败时使用带图 fallback，保证 Popular Events 有展示）
export const getAllEvents = () => async (dispatch) => {
  try {
    dispatch({
      type: "getAlleventsRequest",
    });

    const { data } = await axios.get(`${server}/event/get-all-events`);
    const list =
      data?.events && Array.isArray(data.events) && data.events.length > 0
        ? data.events.map((e) => ({
            ...e,
            images:
              e.images?.length && typeof e.images[0] === "string" && e.images[0].startsWith("http")
                ? e.images
                : [FALLBACK_EVENT_IMAGE],
          }))
        : fallbackEvents;
    dispatch({
      type: "getAlleventsSuccess",
      payload: list,
    });
  } catch (error) {
    dispatch({
      type: "getAlleventsSuccess",
      payload: fallbackEvents,
    });
  }
};
