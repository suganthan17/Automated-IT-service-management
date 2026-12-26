
import { useState } from "react";

const Avatar = ({
    user,
    size = 40,
    color = "#0369A1",
    background = "#E0F2FE"
}) => {

    const [failedImage, setFailedImage] = useState(null);

    const avatar = user?.avatar;

    const initial = (
        user?.name?.trim() ||
        user?.email?.trim() ||
        "U"
    ).charAt(0).toUpperCase();

    return (

        <div
            className="flex shrink-0 items-center
                justify-center overflow-hidden
                rounded-full font-semibold"
            style={{
                width: size,
                height: size,
                color,
                backgroundColor: background,
                fontSize: size * 0.38
            }}
        >

            {avatar && failedImage !== avatar ? (

                <img
                    src={avatar}
                    alt={user?.name || "Profile"}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImage(avatar)}
                    className="h-full w-full object-cover"
                />

            ) : (

                <span>{initial}</span>

            )}

        </div>

    );
};

export default Avatar;
