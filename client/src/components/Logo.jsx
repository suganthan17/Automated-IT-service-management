import { Layers3 } from "lucide-react";

const Logo = ({ light = false }) => {
    return (
        <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 shrink-0
                items-center justify-center rounded-xl
                bg-brand-700 text-white">

                <Layers3 size={25} strokeWidth={1.8} />

            </div>

            <div className="flex flex-col gap-1">

                <span className={`text-sm font-semibold
                    leading-tight tracking-tight sm:text-base
                    ${light ? "text-white" : "text-zinc-900"}`}>

                    Automated IT Service Management

                </span>

                <span className={`text-xs leading-tight
                    ${light ? "text-zinc-300" : "text-zinc-500"}`}>

                    and Intelligent Helpdesk Platform

                </span>

            </div>

        </div>
    );
};

export default Logo;