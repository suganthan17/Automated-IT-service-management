
import { toast } from "sonner";
import CustomToast from "../components/common/CustomToast";

const showToast = (
    type,
    title,
    description,
    options = {}
) => {

    return toast.custom(

        (id) => (

            <CustomToast
                id={id}
                type={type}
                title={title}
                description={description}
            />

        ),

        {
            duration: 3000,
            ...options
        }

    );

};

const notify = {

    success: (title, description, options) =>
        showToast(
            "success",
            title,
            description,
            options
        ),

    error: (title, description, options) =>
        showToast(
            "error",
            title,
            description,
            options
        ),

    warning: (title, description, options) =>
        showToast(
            "warning",
            title,
            description,
            options
        ),

    info: (title, description, options) =>
        showToast(
            "info",
            title,
            description,
            options
        )

};

export default notify;
