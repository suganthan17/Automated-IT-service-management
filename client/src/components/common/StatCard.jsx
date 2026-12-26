
const StatCard = ({
    title,
    value,
    icon: Icon,
    color = "#4338CA",
    background = "#EEF2FF",
    description
}) => {

    return (

        <div className="rounded-xl border
            border-zinc-200 bg-white p-5
            transition-shadow hover:shadow-sm">

            <div className="flex items-start
                justify-between gap-3">

                <div>

                    <p className="text-sm font-medium
                        text-zinc-500">

                        {title}

                    </p>

                    <h3 className="mt-3 text-3xl
                        font-semibold tracking-tight
                        text-zinc-900">

                        {value}

                    </h3>

                </div>

                <div
                    className="flex h-11 w-11
                        shrink-0 items-center
                        justify-center rounded-xl"
                    style={{
                        color: color,
                        backgroundColor: background
                    }}
                >

                    {Icon && (
                        <Icon size={22} strokeWidth={1.8} />
                    )}

                </div>

            </div>

            {description && (

                <p className="mt-4 text-xs text-zinc-500">

                    {description}

                </p>

            )}

        </div>

    );
};

export default StatCard;
