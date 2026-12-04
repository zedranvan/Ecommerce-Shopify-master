import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Header from '../components/Layout/Header'
import styles from "../styles/styles";
import ProfileSideBar from "../components/Profile/ProfileSidebar";
import ProfileContent from "../components/Profile/ProfileContent";
import { getAllOrdersOfUser } from '../redux/actions/order';

const ProfilePage = () => {
    const [active, setActive] = useState(1);
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.user);

    useEffect(() => {
        if (user?._id) dispatch(getAllOrdersOfUser(user._id));
    }, [dispatch, user?._id]);
    return (
        <div className="bg-[#f8fafc] min-h-screen">
            <Header />
            <div className={`${styles.section} py-8 800px:py-12`}>
                <div className="flex bg-white rounded-[32px] overflow-hidden shadow-2xl shadow-slate-200/50 border border-slate-100 min-h-[750px]">
                    {/* Sidebar section with subtle background */}
                    <div className="w-[70px] 800px:w-[320px] bg-slate-50/80 border-r border-slate-100 sticky top-0">
                        <ProfileSideBar active={active} setActive={setActive} />
                    </div>
                    
                    {/* Content area */}
                    <div className="flex-1 bg-white overflow-hidden">
                        <div className="h-full p-4 800px:p-10">
                            <ProfileContent active={active} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProfilePage