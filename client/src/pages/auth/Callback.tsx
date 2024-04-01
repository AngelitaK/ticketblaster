import { useEffect } from "react";
import { useAuth } from "~auth";

const CallbackPage = () => {
    const { getUserData } = useAuth();

    useEffect(() => {
        console.debug("Ching Chong Ling Long");
        getUserData();
    }, [])

    return (
        <></>
    )
}

export default CallbackPage;
