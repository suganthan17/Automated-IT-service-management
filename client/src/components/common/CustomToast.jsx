
import {
    Check,
    X,
    AlertTriangle,
    Info
} from "lucide-react";

import { toast } from "sonner";

const variants = {
    success: {
        icon: Check,
        background: "#14532D",
        color: "#86EFAC"
    },
    error: {
        icon: X,
        background: "#7F1D1D",
        color: "#FCA5A5"
    },
    warning: {
        icon: AlertTriangle,
        background: "#78350F",
        color: "#FCD34D"
    },
    info: {
        icon: Info,
        background: "#1E3A8A",
        color: "#93C5FD"
    }
};

const CustomToast = ({
    id,
    type = "success",
    title,
    description
}) => {

    const variant = variants[type] || variants.info;
    const Icon = variant.icon;

    return (

        <div
            role={type === "error" ? "alert" : "status"}
            className="flex w-full items-center gap-2.5
                rounded-lg border border-[#3F3F46]
                bg-[#18181B] px-3 py-2.5
                font-sans shadow-lg"
        >

            {/* Notification icon */}

            <div
                className="flex h-8 w-8 shrink-0
                    items-center justify-center
                    rounded-full"
                style={{
                    backgroundColor: variant.background,
                    color: variant.color
                }}
            >

                <Icon
                    size={17}
                    strokeWidth={2.5}
                />

            </div>

            {/* Notification content */}

            <div className="min-w-0 flex-1">

                <h4 className="text-[13px] font-semibold
                    leading-tight text-[#FAFAFA]">

                    {title}

                </h4>

                {description && (

                    <p className="mt-0.5 break-words
                        text-[11px] leading-snug
                        text-[#A1A1AA]">

                        {description}

                    </p>

                )}

            </div>

            {/* Close button */}

            <button
                type="button"
                onClick={() => toast.dismiss(id)}
                aria-label="Dismiss notification"
                className="flex h-6 w-6 shrink-0
                    items-center justify-center
                    rounded-md text-[#A1A1AA]
                    transition-colors
                    hover:bg-white/10 hover:text-white"
            >

                <X size={14} />

            </button>

        </div>

    );

};

export default CustomToast;
