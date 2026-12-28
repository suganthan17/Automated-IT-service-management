const fieldLimits = {
  building: 100,
  floor: 50,
  deskNumber: 50,
  systemId: 100,
  additionalDetails: 500
};

export const validateWorkstation = (value = {}) => {

  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error("Invalid workstation details.");
  }

  const workstation = {};

  for (const [field, limit] of Object.entries(fieldLimits)) {

    const input = value[field] ?? "";

    if (
      typeof input !== "string" ||
      input.trim().length > limit
    ) {
      throw new Error(
        `Invalid workstation field: ${field}`
      );
    }

    workstation[field] = input.trim();

  }

  return workstation;
};

export const hasOnSiteLocation = (workstation) => {

  return Boolean(
    workstation?.building?.trim() &&
    workstation?.floor?.trim() &&
    workstation?.deskNumber?.trim()
  );

};