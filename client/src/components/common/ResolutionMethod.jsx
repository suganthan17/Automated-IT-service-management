import {
  Monitor,
  Wrench,
  Layers
} from "lucide-react";

const methods = {
  Remote: {
    icon: Monitor,
    label: "Remote Support",
    style: "bg-sky-50 text-sky-700"
  },
  "On-site": {
    icon: Wrench,
    label: "On-site Support",
    style: "bg-amber-50 text-amber-700"
  },
  Hybrid: {
    icon: Layers,
    label: "Hybrid Support",
    style: "bg-indigo-50 text-indigo-700"
  }
};

const ResolutionMethod = ({ method }) => {

  const config = methods[method];

  if (!config) {
    return (
      <span className="text-[12px] text-zinc-500">
        Not recorded
      </span>
    );
  }

  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center
      gap-1.5 rounded-md px-2 py-1
      text-[11px] font-medium ${config.style}`}>

      <Icon size={13} />

      {config.label}

    </span>
  );
};

export default ResolutionMethod;