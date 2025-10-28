import { IDiagnosticSession } from "../models/DiagnosticSession.js";

export const computeHealthSummary = (session: IDiagnosticSession) => {
  const coolant = session.pidSnapshot?.coolant ?? 90;
  const rpm = session.pidSnapshot?.rpm ?? 1000;
  const dtcCount = session.dtcs?.length ?? 0;

  let status = "good";
  if (dtcCount > 3 || coolant > 110) status = "critical";
  else if (dtcCount > 0 || coolant > 100) status = "warning";

  return {
    healthStatus: status,
    coolant,
    rpm,
    totalCodes: dtcCount
  };
};
